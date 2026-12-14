// ============================================================
// Authentification & sécurité
// - Mots de passe hachés avec scrypt (sel aléatoire par utilisateur)
// - Sessions par cookie HttpOnly signé (HMAC-SHA256, SESSION_SECRET)
// - Limitation des tentatives de connexion (anti brute-force)
// - Aucun secret en clair dans le code : variables d'environnement
// ============================================================
import crypto from 'crypto'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'

export const SESSION_COOKIE = 'luvhes_session'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 jours

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (secret && Buffer.byteLength(secret, 'utf8') >= 32) return secret
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET doit contenir au moins 32 octets en production.')
  }
  // En développement uniquement, secret local déterministe.
  return crypto
    .createHash('sha256')
    .update(`luvhes-fallback-${process.env.DATABASE_URL || 'dev'}`)
    .digest('hex')
}

// ---------- Mots de passe (scrypt) ----------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [algo, salt, hash] = stored.split('$')
    if (algo !== 'scrypt' || !salt || !hash) return false
    const candidate = crypto.scryptSync(password, salt, 64)
    const expected = Buffer.from(hash, 'hex')
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

// ---------- Sessions signées ----------

export type SessionPayload = {
  uid: string
  email: string
  name: string
  role: string
  exp: number
}

function sign(data: string): string {
  return crypto.createHmac('sha256', sessionSecret()).update(data).digest('base64url')
}

export function createSessionToken(user: { id: string; email: string; name: string; role: string }): string {
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body)}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = sign(body)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionPayload
    if (!payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

/** Lit la session courante depuis les cookies de la requête. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  return verifySessionToken(store.get(SESSION_COOKIE)?.value)
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  }
}

// ---------- Limitation des tentatives de connexion ----------

type Attempt = { count: number; lockedUntil: number }
const attempts = new Map<string, Attempt>()
const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000

function attemptKey(email: string, ip: string): string {
  return `${email.toLowerCase()}|${ip}`
}

export function checkRateLimit(email: string, ip: string): { allowed: boolean; retryAfterMin?: number } {
  const a = attempts.get(attemptKey(email, ip))
  if (!a) return { allowed: true }
  if (a.lockedUntil > Date.now()) {
    return { allowed: false, retryAfterMin: Math.ceil((a.lockedUntil - Date.now()) / 60000) }
  }
  if (a.lockedUntil !== 0 && a.lockedUntil <= Date.now() && a.count >= MAX_ATTEMPTS) {
    attempts.delete(attemptKey(email, ip))
  }
  return { allowed: true }
}

export function registerFailedAttempt(email: string, ip: string): void {
  const key = attemptKey(email, ip)
  const a = attempts.get(key) || { count: 0, lockedUntil: 0 }
  a.count += 1
  if (a.count >= MAX_ATTEMPTS) {
    a.lockedUntil = Date.now() + LOCK_MS
    a.count = 0
  }
  attempts.set(key, a)
}

export function clearAttempts(email: string, ip: string): void {
  attempts.delete(attemptKey(email, ip))
}

/** Nettoyage périodique des entrées expirées. */
setInterval(() => {
  const now = Date.now()
  for (const [k, v] of attempts) if (v.lockedUntil && v.lockedUntil < now) attempts.delete(k)
}, 60 * 60 * 1000).unref?.()

// ---------- Authentification utilisateur ----------

export async function authenticate(email: string, password: string): Promise<{ ok: boolean; user?: { id: string; email: string; name: string; role: string }; error?: string }> {
  const user = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } })
  if (!user || !user.active) return { ok: false, error: 'Identifiants incorrects.' }
  if (!verifyPassword(password, user.passwordHash)) return { ok: false, error: 'Identifiants incorrects.' }
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } }
}
