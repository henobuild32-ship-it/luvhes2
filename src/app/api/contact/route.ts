import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Enregistre un message envoyé via le formulaire de contact.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body?.name || '').trim()
    const message = String(body?.message || '').trim()
    if (name.length < 2 || message.length < 5) {
      return NextResponse.json({ ok: false, error: 'Merci de renseigner votre nom et votre message.' }, { status: 400 })
    }
    await db.contactMessage.create({
      data: {
        name: name.slice(0, 120),
        email: String(body?.email || '').trim().slice(0, 200) || null,
        phone: String(body?.phone || '').trim().slice(0, 60) || null,
        subject: String(body?.subject || '').trim().slice(0, 200) || null,
        message: message.slice(0, 5000),
      },
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'Impossible d’enregistrer le message. Réessayez.' }, { status: 500 })
  }
}
