import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { fail, ok, readJson, requireAuth, toMediaJson } from '@/lib/api-utils'
import { RESOURCE_DEFS } from '@/lib/resources'

export const dynamic = 'force-dynamic'

type Delegate = {
  findUnique: (args: unknown) => Promise<unknown>
  update: (args: unknown) => Promise<unknown>
  delete: (args: unknown) => Promise<unknown>
}

function delegate(resource: string): Delegate | null {
  const def = RESOURCE_DEFS[resource]
  if (!def) return null
  return (db as unknown as Record<string, Delegate>)[def.model] ?? null
}

async function ctx({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params
  const def = RESOURCE_DEFS[resource]
  return { resource, id, def }
}

// Détail
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> },
) {
  const { resource, id, def } = await ctx(context)
  if (!def) return fail('Ressource inconnue.', 404)
  const auth = await requireAuth(def.permission, req)
  if (!auth.ok) return auth.res
  const d = delegate(resource)
  if (!d) return fail('Ressource indisponible.', 500)
  const item = await d.findUnique({ where: { id } })
  if (!item) return fail('Élément introuvable.', 404)
  return ok({ item })
}

// Modification
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> },
) {
  const { resource, id, def } = await ctx(context)
  if (!def) return fail('Ressource inconnue.', 404)
  if (!def.update) return fail('Modification non permise pour cette ressource.', 405)
  const auth = await requireAuth(def.permission, req)
  if (!auth.ok) return auth.res
  const d = delegate(resource)
  if (!d) return fail('Ressource indisponible.', 500)

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')

  const parsed = def.update.safeParse(body)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return fail(`Donnée invalide (${first.path.join('.') || 'champ'}) : ${first.message}`)
  }

  const data = { ...(parsed.data as Record<string, unknown>) }
  if (data.images && typeof data.images !== 'string') data.images = toMediaJson(data.images)
  if (data.documents && typeof data.documents !== 'string') data.documents = toMediaJson(data.documents)

  try {
    const item = await d.update({ where: { id }, data })
    return ok({ item })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Modification impossible.', 500)
  }
}

// Suppression
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> },
) {
  const { resource, id, def } = await ctx(context)
  if (!def) return fail('Ressource inconnue.', 404)
  const auth = await requireAuth(def.permission, req)
  if (!auth.ok) return auth.res
  const d = delegate(resource)
  if (!d) return fail('Ressource indisponible.', 500)
  try {
    await d.delete({ where: { id } })
    return ok({ deleted: id })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Suppression impossible.', 500)
  }
}
