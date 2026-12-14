import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { put } from '@vercel/blob'
import { db } from '@/lib/db'
import { fail, clientIp } from '@/lib/api-utils'
import { checkRateLimit, registerFailedAttempt, clearAttempts } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads')

// Inscription bénévole (public) — enregistrée en base avec statut EN_ATTENTE.
// Le CV (PDF/Word, 8 Mo max) est transmis en multipart et stocké hors du
// dossier public ; il n'est accessible qu'aux utilisateurs autorisés.
export async function POST(req: NextRequest) {
  const ip = clientIp(req)
  const limit = checkRateLimit(`volunteer:${ip}`, ip)
  if (!limit.allowed) {
    return fail('Trop d’envois depuis cet appareil. Réessayez plus tard.', 429)
  }

  try {
    const ct = req.headers.get('content-type') || ''
    let data: Record<string, string> = {}
    let cvFile: string | null = null

    if (ct.includes('multipart/form-data')) {
      const form = await req.formData()
      for (const [k, v] of form.entries()) {
        if (typeof v === 'string') data[k] = v
      }
      const cv = form.get('cv')
      if (cv instanceof File && cv.size > 0) {
        const allowed = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ]
        const maxCvBytes = process.env.VERCEL === '1' ? 4 * 1024 * 1024 : 8 * 1024 * 1024
        if (!allowed.includes(cv.type) || cv.size > maxCvBytes) {
          return fail(`CV invalide (PDF ou Word, ${maxCvBytes / 1024 / 1024} Mo maximum).`)
        }
        cvFile = await saveCv(cv)
        if (!cvFile) return fail('Impossible d’enregistrer le CV. Réessayez.', 500)
      }
    } else {
      data = (await req.json()) as Record<string, string>
    }

    const lastName = String(data.lastName || '').trim()
    const firstName = String(data.firstName || '').trim()
    const phone = String(data.phone || '').trim()

    if (lastName.length < 2 || firstName.length < 2 || phone.length < 6) {
      return fail('Merci de renseigner au minimum votre nom, votre prénom et un numéro de téléphone valide.')
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return fail('Adresse électronique invalide.')
    }

    await db.volunteer.create({
      data: {
        lastName: lastName.slice(0, 100),
        postName: String(data.postName || '').trim().slice(0, 100) || null,
        firstName: firstName.slice(0, 100),
        sex: data.sex === 'M' ? 'M' : 'F',
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        address: String(data.address || '').trim().slice(0, 300) || null,
        phone: phone.slice(0, 60),
        email: String(data.email || '').trim().slice(0, 200) || null,
        profession: String(data.profession || '').trim().slice(0, 150) || null,
        skills: String(data.skills || '').trim().slice(0, 2000) || null,
        desiredDomain: String(data.desiredDomain || '').trim().slice(0, 150) || null,
        availability: String(data.availability || '').trim().slice(0, 200) || null,
        message: String(data.message || '').trim().slice(0, 5000) || null,
        cvFile,
        status: 'EN_ATTENTE',
      },
    })

    clearAttempts(`volunteer:${ip}`, ip)
    return NextResponse.json({ ok: true })
  } catch {
    registerFailedAttempt(`volunteer:${ip}`, ip)
    return fail('Impossible d’envoyer votre candidature. Vérifiez les champs et réessayez.', 500)
  }
}

async function saveCv(file: File): Promise<string | null> {
  try {
    await mkdir(UPLOAD_DIR, { recursive: true })
    const ext = path.extname(file.name).toLowerCase().slice(0, 10)
    const safeExt = ['.pdf', '.doc', '.docx'].includes(ext) ? ext : '.pdf'
    const name = `cv-${crypto.randomUUID()}${safeExt}`
    if (process.env.VERCEL === '1') {
      const token = process.env.BLOB_PRIVATE_READ_WRITE_TOKEN
      if (!token) return null
      await put(`cv/${name}`, Buffer.from(await file.arrayBuffer()), {
        access: 'private',
        token,
        addRandomSuffix: false,
        contentType: file.type,
      })
      return `/api/files/${name}`
    }
    await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()))
    return `/api/files/${name}`
  } catch {
    return null
  }
}
