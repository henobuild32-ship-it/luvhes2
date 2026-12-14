// ============================================================
// Utilitaires API : réponses JSON, garde d'authentification,
// protection CSRF (origine + en-tête personnalisé), IP client.
// ============================================================
import { NextRequest, NextResponse } from 'next/server'
import { getSession, type SessionPayload } from '@/lib/auth'
import { can } from '@/lib/permissions'

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status })
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status })
}

export function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local'
  )
}

type AuthSuccess = { ok: true; session: SessionPayload }
type AuthFail = { ok: false; res: NextResponse }

/**
 * Vérifie la session et, si `resource` est fourni, le droit d'accès
 * du rôle sur cette ressource. Pour les mutations, exige aussi un
 * en-tête personnalisé (protection CSRF : impossible à envoyer
 * cross-origin sans réponse CORS).
 */
export async function requireAuth(
  resource?: string,
  req?: NextRequest,
): Promise<AuthSuccess | AuthFail> {
  const session = await getSession()
  if (!session) {
    return { ok: false, res: fail('Non autorisé — connectez-vous.', 401) }
  }
  if (resource && !can(session.role, resource)) {
    return { ok: false, res: fail('Votre rôle ne permet pas cette action.', 403) }
  }
  if (req && !['GET', 'HEAD'].includes(req.method)) {
    if (req.headers.get('x-luvhes-client') !== 'web') {
      return { ok: false, res: fail('Requête refusée (origine invalide).', 403) }
    }
  }
  return { ok: true, session }
}

/** Lit et parse le corps JSON en tolérant les erreurs. */
export async function readJson<T = Record<string, unknown>>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T
  } catch {
    return null
  }
}

/** Valeur texte sûre (trim + longueur max). */
export function str(v: unknown, max = 5000): string | null {
  if (v === undefined || v === null) return null
  const s = String(v).trim()
  return s ? s.slice(0, max) : null
}

/** Convertit un tableau d'URLs en chaîne JSON pour SQLite. */
export function toMediaJson(v: unknown): string {
  if (Array.isArray(v)) return JSON.stringify(v.filter((x) => typeof x === 'string').slice(0, 20))
  if (typeof v === 'string' && v.trim().startsWith('[')) return v
  return '[]'
}
