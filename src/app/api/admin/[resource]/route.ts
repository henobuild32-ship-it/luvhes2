import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import type { PrismaClient } from '@prisma/client'
import { fail, ok, readJson, requireAuth, toMediaJson } from '@/lib/api-utils'
import { RESOURCE_DEFS } from '@/lib/resources'

export const dynamic = 'force-dynamic'

type Delegate = {
  findMany: (args: unknown) => Promise<unknown[]>
  count: (args: unknown) => Promise<number>
  create: (args: unknown) => Promise<unknown>
}

function delegate(resource: string): Delegate | null {
  const def = RESOURCE_DEFS[resource]
  if (!def) return null
  return (db as unknown as Record<string, Delegate>)[def.model] ?? null
}

// Liste (recherche, filtres, pagination) + création.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params
  const def = RESOURCE_DEFS[resource]
  if (!def) return fail('Ressource inconnue.', 404)

  const auth = await requireAuth(def.permission, req)
  if (!auth.ok) return auth.res

  const d = delegate(resource)
  if (!d) return fail('Ressource indisponible.', 500)

  const url = new URL(req.url)
  const q = (url.searchParams.get('q') || '').trim()
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const perPage = Math.min(100, Math.max(1, Number(url.searchParams.get('perPage')) || 20))

  const where: Record<string, unknown> = {}
  if (q && def.searchFields.length) {
    where.OR = def.searchFields.map((f) => ({ [f]: { contains: q } }))
  }
  for (const [key, type] of Object.entries(def.filters || {})) {
    const v = url.searchParams.get(key)
    if (v === null || v === '') continue
    if (type === 'number') where[key] = Number(v)
    else if (v === 'true') where[key] = true
    else if (v === 'false') where[key] = false
    else where[key] = v
  }

  const [items, total] = await Promise.all([
    d.findMany({
      where,
      orderBy: def.defaultOrder,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    d.count({ where }),
  ])

  return ok({ items, total, page, perPage })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params
  const def = RESOURCE_DEFS[resource]
  if (!def) return fail('Ressource inconnue.', 404)
  if (!def.create) return fail('Création non permise pour cette ressource.', 405)

  const auth = await requireAuth(def.permission, req)
  if (!auth.ok) return auth.res

  const d = delegate(resource)
  if (!d) return fail('Ressource indisponible.', 500)

  const body = await readJson<Record<string, unknown>>(req)
  if (!body) return fail('Requête invalide.')

  const parsed = def.create.safeParse(body)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    return fail(`Donnée invalide (${first.path.join('.') || 'champ'}) : ${first.message}`)
  }

  const data = { ...(parsed.data as Record<string, unknown>) }
  // Les tableaux de médias sont déjà transformés en JSON par zod
  if (data.images && typeof data.images !== 'string') data.images = toMediaJson(data.images)
  if (data.documents && typeof data.documents !== 'string') data.documents = toMediaJson(data.documents)

  try {
    const created = await d.create({ data })
    return ok({ item: created }, 201)
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Création impossible.', 500)
  }
}
