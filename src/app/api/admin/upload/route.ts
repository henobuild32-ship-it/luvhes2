import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { fail, ok, requireAuth } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads')
const IMAGE_LIMIT = 10 * 1024 * 1024
const VIDEO_LIMIT = 100 * 1024 * 1024
const DOCUMENT_LIMIT = 10 * 1024 * 1024

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
  'video/mp4': '.mp4', 'video/webm': '.webm',
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
}

const GALLERY_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm',
]

export async function GET(req: NextRequest) {
  const auth = await requireAuth('gallery', req)
  if (!auth.ok) return auth.res
  return ok({ blobUpload: process.env.VERCEL === '1' && Boolean(process.env.BLOB_PUBLIC_READ_WRITE_TOKEN) })
}

export async function POST(req: NextRequest) {
  if (req.headers.get('content-type')?.includes('application/json')) {
    let body: HandleUploadBody & { type?: string }
    try {
      body = await req.json() as HandleUploadBody & { type?: string }
    } catch {
      return fail('Requête Blob invalide.')
    }

    // Vercel's signed completion callback has no browser session. Token requests do.
    if (body.type !== 'blob.upload-completed') {
      const auth = await requireAuth('gallery')
      if (!auth.ok) return auth.res
      const origin = req.headers.get('origin')
      if (!origin || new URL(origin).origin !== new URL(req.url).origin) {
        return fail('Requête refusée (origine invalide).', 403)
      }
    }

    if (process.env.VERCEL !== '1' || !process.env.BLOB_PUBLIC_READ_WRITE_TOKEN) {
      return fail('Le stockage Blob public n’est pas configuré.', 503)
    }
    try {
      const response = await handleUpload({
        body,
        request: req,
        token: process.env.BLOB_PUBLIC_READ_WRITE_TOKEN,
        onBeforeGenerateToken: async (pathname) => {
          const extension = path.extname(pathname).toLowerCase()
          const allowed = Object.entries(EXTENSIONS)
            .filter(([mime]) => mime.startsWith('image/') || mime.startsWith('video/'))
            .map(([, ext]) => ext)
          if (!allowed.includes(extension)) throw new Error('Format de média non accepté.')
          return {
            allowedContentTypes: GALLERY_TYPES,
            maximumSizeInBytes: VIDEO_LIMIT,
            addRandomSuffix: true,
          }
        },
        onUploadCompleted: async () => undefined,
      })
      return NextResponse.json(response)
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Téléversement Blob impossible.' },
        { status: 400 },
      )
    }
  }

  const auth = await requireAuth('gallery', req)
  if (!auth.ok) return auth.res

  if (process.env.VERCEL === '1') {
    return fail('Utilisez le téléversement direct vers le stockage Blob.', 400)
  }
  const contentLength = Number(req.headers.get('content-length') || 0)
  if (contentLength > VIDEO_LIMIT + 1024 * 1024) return fail('Fichier trop volumineux. La limite des vidéos est de 100 Mo.', 413)

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return fail('Le fichier envoyé est invalide.')
  }
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return fail('Choisissez un fichier à téléverser.')

  const extension = EXTENSIONS[file.type]
  if (!extension) return fail('Format refusé. Utilisez une photo JPG, PNG, WebP, GIF, une vidéo MP4 ou WebM, ou un document accepté.')

  const isImage = file.type.startsWith('image/')
  const isVideo = file.type.startsWith('video/')
  const limit = isImage ? IMAGE_LIMIT : isVideo ? VIDEO_LIMIT : DOCUMENT_LIMIT
  if (file.size > limit) {
    return fail(`Fichier trop volumineux. Limite : ${Math.round(limit / 1024 / 1024)} Mo.`, 413)
  }

  const input = Buffer.from(await file.arrayBuffer())
  let output: Buffer<ArrayBufferLike> = input
  let name: string

  if (isImage && file.type !== 'image/gif') {
    try {
      output = await sharp(input, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toBuffer()
      name = `${randomUUID()}.webp`
    } catch {
      return fail('Cette image ne peut pas être traitée. Essayez un fichier JPG, PNG ou WebP valide.')
    }
  } else {
    name = `${randomUUID()}${extension}`
  }

  await mkdir(UPLOAD_DIR, { recursive: true })
  await writeFile(path.join(UPLOAD_DIR, name), output, { flag: 'wx' })
  return ok({ file: { name, url: `/api/files/${name}`, mediaType: isVideo ? 'VIDEO' : isImage ? 'IMAGE' : null } }, 201)
}
