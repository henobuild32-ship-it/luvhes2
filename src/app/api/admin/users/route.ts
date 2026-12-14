import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { fail, ok, readJson, requireAuth } from '@/lib/api-utils'
import { hashPassword } from '@/lib/auth'
import { ROLES } from '@/lib/permissions'

export const dynamic = 'force-dynamic'

const createSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER', 'EDITOR']),
  password: z.string().min(8).max(200),
  active: z.boolean().default(true),
})

// Liste des utilisateurs (super administrateur uniquement).
export async function GET(req: NextRequest) {
  const auth = await requireAuth('users', req)
  if (!auth.ok) return auth.res

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  })
  return ok({ items: users })
}

// Création d'un utilisateur (mot de passe haché avec scrypt).
export async function POST(req: NextRequest) {
  const auth = await requireAuth('users', req)
  if (!auth.ok) return auth.res

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return fail(
      `Donnée invalide (${first.path.join('.') || 'champ'}) : ${first.path[0] === 'password' ? 'au moins 8 caractères requis' : first.message}`,
    )
  }

  const { name, email, role, password, active } = parsed.data
  if (!(Object.values(ROLES) as string[]).includes(role)) return fail('Rôle invalide.')

  try {
    const user = await db.user.create({
      data: {
        name,
        email: email.toLowerCase().trim(),
        role,
        active,
        passwordHash: hashPassword(password),
      },
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    })
    return ok({ item: user }, 201)
  } catch {
    return fail('Impossible de créer ce compte (adresse e-mail déjà utilisée ?).', 409)
  }
}
