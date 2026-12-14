import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { fail, clientIp } from '@/lib/api-utils'
import { checkRateLimit, registerFailedAttempt } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Promesse de contribution (public).
// AUCUN paiement réel n'est simulé : la promesse est enregistrée avec le
// statut EN_ATTENTE et doit être vérifiée par le responsable financier
// après réception effective du virement/versement sur le compte UBA.
export async function POST(req: NextRequest) {
  const ip = clientIp(req)
  const limit = checkRateLimit(`donation:${ip}`, ip)
  if (!limit.allowed) {
    return fail('Trop d’envois depuis cet appareil. Réessayez plus tard.', 429)
  }

  try {
    const body = (await req.json()) as Record<string, unknown>
    const donorName = String(body?.donorName || '').trim()
    const amount = Number(body?.amount)

    if (donorName.length < 2) return fail('Merci d’indiquer votre nom.')
    if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) {
      return fail('Montant invalide.')
    }
    const currency = ['USD', 'CDF', 'EUR'].includes(String(body?.currency)) ? String(body.currency) : 'USD'
    const method = ['VIREMENT', 'ESPECES', 'MOBILE', 'MPESA', 'AIRTEL', 'ORANGE', 'AUTRE'].includes(String(body?.method))
      ? String(body.method)
      : 'AUTRE'

    await db.donation.create({
      data: {
        donorName: donorName.slice(0, 150),
        donorContact: String(body?.donorContact || '').trim().slice(0, 200) || null,
        amount,
        currency,
        method,
        status: 'EN_ATTENTE',
        note: String(body?.note || '').trim().slice(0, 2000) || null,
      },
    })

    return NextResponse.json({ ok: true })
  } catch {
    registerFailedAttempt(`donation:${ip}`, ip)
    return fail('Impossible d’enregistrer votre promesse. Réessayez.', 500)
  }
}
