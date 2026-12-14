import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { fail, ok, readJson, requireAuth } from '@/lib/api-utils'
import { hashPassword } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const updateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  email: z.string().email().max(200).optional(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER', 'EDITOR']).optional(),
  active: z.boolean().optional(),
  password: z.string().min(8).max(200).optional(),
})

const select = {
  id: true,
  name: true,
  email: true,
  role: true,
  active: true,
  lastLoginAt: true,
  createdAt: true,
}

// Modification d'un utilisateur.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const auth = await requireAuth('users', req)
  if (!auth.ok) return auth.res

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')

  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return fail(`Donnée invalide (${first.path.join('.') || 'champ'}) : ${first.message}`)
  }

  const target = await db.user.findUnique({ where: { id } })
  if (!target) return fail('Utilisateur introuvable.', 404)

  const data = { ...parsed.data } as Record<string, unknown>
  if (data.password) {
    data.passwordHash = hashPassword(String(data.password))
    delete data.password
  }

  // Sécurité : ne jamais désactiver ou rétrograder le dernier super admin actif
  if (
    target.role === 'SUPER_ADMIN' &&
    ((data.active === false && target.active) ||
      (typeof data.role === 'string' && data.role !== 'SUPER_ADMIN'))
  ) {
    const others = await db.user.count({
      where: { role: 'SUPER_ADMIN', active: true, NOT: { id } },
    })
    if (others === 0) {
      return fail('Impossible : au moins un super administrateur actif doit être conservé.', 400)
    }
  }

  try {
    const user = await db.user.update({ where: { id }, data, select })
    return ok({ item: user })
  } catch {
    return fail('Modification impossible (adresse e-mail déjà utilisée ?).', 409)
  }
}

// Suppression d'un utilisateur.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const auth = await requireAuth('users', req)
  if (!auth.ok) return auth.res

  if (auth.session.uid === id) {
    return fail('Vous ne pouvez pas supprimer votre propre compte.')
  }

  const target = await db.user.findUnique({ where: { id } })
  if (!target) return fail('Utilisateur introuvable.', 404)

  if (target.role === 'SUPER_ADMIN') {
    const others = await db.user.count({
      where: { role: 'SUPER_ADMIN', active: true, NOT: { id } },
    })
    if (others === 0) {
      return fail('Impossible : au moins un super administrateur actif doit être conservé.', 400)
    }
  }

  await db.user.delete({ where: { id } })
  return ok({ deleted: id })
}
