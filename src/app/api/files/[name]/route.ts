import { NextRequest, NextResponse } from 'next/server'
import { stat } from 'fs/promises'
import { createReadStream } from 'fs'
import { Readable } from 'stream'
import path from 'path'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/api-utils'
import { get } from '@vercel/blob'

export const dynamic = 'force-dynamic'

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads')

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

// Sert un fichier téléversé (nom strictement validé : aucune traversée de
// chemin possible). Le dossier public reste réservé aux assets du site.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params
  // Sécurité : nom alphanumérique + tirets + point + extension connue uniquement
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
    return NextResponse.json({ ok: false, error: 'Nom de fichier invalide.' }, { status: 400 })
  }
  const ext = path.extname(name).toLowerCase()
  if (!MIME[ext]) {
    return NextResponse.json({ ok: false, error: 'Type non pris en charge.' }, { status: 400 })
  }

  // Les CV sont des données personnelles : ils ne sont jamais servis comme fichiers publics.
  const cv = await db.volunteer.findFirst({ where: { cvFile: `/api/files/${name}` }, select: { id: true } })
  if (cv) {
    const auth = await requireAuth('volunteers', req)
    if (!auth.ok) return auth.res
    if (process.env.VERCEL === '1') {
      if (!process.env.BLOB_PRIVATE_READ_WRITE_TOKEN) {
        return NextResponse.json({ ok: false, error: 'Stockage privé non configuré.' }, { status: 503 })
      }
      const blob = await get(`cv/${name}`, {
        access: 'private',
        token: process.env.BLOB_PRIVATE_READ_WRITE_TOKEN,
      })
      if (!blob || blob.statusCode !== 200) {
        return NextResponse.json({ ok: false, error: 'Fichier introuvable.' }, { status: 404 })
      }
      return new NextResponse(blob.stream, {
        headers: {
          'Content-Type': blob.blob.contentType,
          'Content-Disposition': `attachment; filename="${name}"`,
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    }
  }

  const full = path.join(UPLOAD_DIR, name)
  if (!full.startsWith(UPLOAD_DIR)) {
    return NextResponse.json({ ok: false, error: 'Accès refusé.' }, { status: 403 })
  }

  try {
    const info = await stat(full)
    if (!info.isFile()) throw new Error('not a file')
    const range = req.headers.get('range')
    if (range && MIME[ext].startsWith('video/')) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range)
      if (!match) return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${info.size}` } })
      const start = match[1] ? Number(match[1]) : 0
      const end = match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1
      if (start >= info.size || end < start) {
        return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${info.size}` } })
      }
      const stream = createReadStream(full, { start, end })
      return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
        status: 206,
        headers: {
          'Content-Type': MIME[ext],
          'Content-Length': String(end - start + 1),
          'Content-Range': `bytes ${start}-${end}/${info.size}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': cv ? 'private, no-store' : 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    }
    const stream = createReadStream(full)
    return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        'Content-Type': MIME[ext],
        'Content-Length': String(info.size),
        'Accept-Ranges': MIME[ext].startsWith('video/') ? 'bytes' : 'none',
        'Cache-Control': cv ? 'private, no-store' : 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ ok: false, error: 'Fichier introuvable.' }, { status: 404 })
  }
}
