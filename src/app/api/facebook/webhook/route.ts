import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { getSettings, syncFacebook } from '@/lib/facebook'

export const dynamic = 'force-dynamic'

/**
 * Webhook Meta (Graph API) — notifications en temps réel.
 *
 * GET  : vérification de l'abonnement par Meta (hub.challenge).
 * POST : événement "feed" de la page → déclenche une synchronisation immédiate
 *        afin que toute nouvelle publication/photo/vidéo apparaisse sur le site.
 *
 * URL à renseigner dans l'application Meta :
 *   https://<votre-domaine>/api/facebook/webhook
 * Verify Token : variable d'environnement FB_WEBHOOK_VERIFY_TOKEN.
 */
const WEBHOOK_VERIFY_TOKEN = process.env.FB_WEBHOOK_VERIFY_TOKEN

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode')
  const token = req.nextUrl.searchParams.get('hub.verify_token')
  const challenge = req.nextUrl.searchParams.get('hub.challenge')

  if (WEBHOOK_VERIFY_TOKEN && mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge || '', { status: 200 })
  }
  return new NextResponse('Forbidden', { status: 403 })
}

type WebhookChange = { field?: string; value?: Record<string, unknown> }
type WebhookEntry = { id?: string; changes?: WebhookChange[] }

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()
    const settings = await getSettings()
    const signature = req.headers.get('x-hub-signature-256') || ''
    if (!settings.facebookAppSecret || !/^sha256=[a-f0-9]{64}$/i.test(signature)) {
      return new NextResponse('Unauthorized', { status: 401 })
    }
    const expected = `sha256=${crypto.createHmac('sha256', settings.facebookAppSecret).update(rawBody).digest('hex')}`
    const suppliedBytes = Buffer.from(signature)
    const expectedBytes = Buffer.from(expected)
    if (suppliedBytes.length !== expectedBytes.length || !crypto.timingSafeEqual(suppliedBytes, expectedBytes)) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const payload = JSON.parse(rawBody) as { object?: string; entry?: WebhookEntry[] }

    if (payload.object === 'page' && Array.isArray(payload.entry)) {
      const concerned = payload.entry.some(
        (e) => !settings.facebookPageId || !e.id || e.id === settings.facebookPageId,
      )
      const feedEvent = payload.entry.some((e) =>
        (e.changes || []).some((c) => c.field === 'feed'),
      )
      if (concerned && feedEvent) {
        // Synchronisation immédiate : la publication Facebook apparaît sur le site en quelques secondes.
        await syncFacebook(true)
      }
    }
    // Meta exige toujours un 200 rapide, même en cas d'erreur interne.
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: true })
  }
}
