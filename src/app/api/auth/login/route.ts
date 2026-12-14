import { NextRequest, NextResponse } from 'next/server'
import {
  authenticate,
  checkRateLimit,
  clearAttempts,
  createSessionToken,
  registerFailedAttempt,
  SESSION_COOKIE,
  sessionCookieOptions,
} from '@/lib/auth'
import { clientIp, fail, readJson } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const body = await readJson<{ email?: string; password?: string }>(req)
  const email = String(body?.email || '').trim()
  const password = String(body?.password || '')
  const ip = clientIp(req)

  if (!email || !password) {
    return fail('Veuillez saisir votre adresse e-mail et votre mot de passe.')
  }

  // Limitation des tentatives (anti brute-force)
  const limit = checkRateLimit(email, ip)
  if (!limit.allowed) {
    return fail(
      `Trop de tentatives échouées. Réessayez dans ${limit.retryAfterMin} minute(s).`,
      429,
    )
  }

  const result = await authenticate(email, password)
  if (!result.ok) {
    registerFailedAttempt(email, ip)
    return fail(result.error || 'Identifiants incorrects.', 401)
  }

  clearAttempts(email, ip)
  const token = createSessionToken(result.user!)
  const res = NextResponse.json({ ok: true, user: result.user })
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions())
  return res
}
