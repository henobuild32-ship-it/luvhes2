import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { fail, ok, readJson, requireAuth } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

// Tableaux sauvegardés (l'ordre respecte les dépendances éventuelles)
const TABLES: { key: string; delegate: string }[] = [
  { key: 'users', delegate: 'user' },
  { key: 'settings', delegate: 'settings' },
  { key: 'teamMembers', delegate: 'teamMember' },
  { key: 'domains', delegate: 'domain' },
  { key: 'projects', delegate: 'project' },
  { key: 'activities', delegate: 'activity' },
  { key: 'beneficiaries', delegate: 'beneficiary' },
  { key: 'volunteers', delegate: 'volunteer' },
  { key: 'partners', delegate: 'partner' },
  { key: 'donations', delegate: 'donation' },
  { key: 'publications', delegate: 'publication' },
  { key: 'galleryItems', delegate: 'galleryItem' },
  { key: 'events', delegate: 'event' },
  { key: 'documents', delegate: 'document' },
  { key: 'contactMessages', delegate: 'contactMessage' },
  { key: 'facebookPosts', delegate: 'facebookPost' },
]

// Sauvegarde complète (JSON téléchargeable, super administrateur).
// Les mots de passe sont inclus sous forme hachée (scrypt) — jamais en clair.
export async function GET(req: NextRequest) {
  const auth = await requireAuth('backup', req)
  if (!auth.ok) return auth.res

  const data: Record<string, unknown> = {
    _application: 'ONGD LUVHES FAMILLE ESENGO',
    _version: 1,
    _exportedAt: new Date().toISOString(),
  }

  for (const t of TABLES) {
    const delegate = (db as unknown as Record<string, { findMany: (a?: unknown) => Promise<unknown[]> }>)[t.delegate]
    data[t.key] = await delegate.findMany()
  }

  const date = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="luvhes-sauvegarde-${date}.json"`,
    },
  })
}

// Restauration : remplace l'intégralité des données par le contenu du
// fichier de sauvegarde (super administrateur uniquement).
export async function POST(req: NextRequest) {
  const auth = await requireAuth('backup', req)
  if (!auth.ok) return auth.res

  const body = await readJson<Record<string, unknown>>(req)
  if (!body || body._application !== 'ONGD LUVHES FAMILLE ESENGO' || body._version !== 1) {
    return fail('Fichier de sauvegarde invalide (en-tête non reconnu).')
  }

  try {
    await db.$transaction(async (tx) => {
      // 1. Vidage (ordre inverse)
      for (const t of [...TABLES].reverse()) {
        const delegate = (tx as unknown as Record<string, { deleteMany: () => Promise<unknown> }>)[t.delegate]
        await delegate.deleteMany()
      }
      // 2. Réinsertion
      for (const t of TABLES) {
        const rows = body[t.key]
        if (!Array.isArray(rows) || rows.length === 0) continue
        const delegate = (tx as unknown as Record<string, { createMany: (a: unknown) => Promise<unknown> }>)[t.delegate]
        await delegate.createMany({
          data: (rows as Record<string, unknown>[]).map((r) => reviver(r)),
        })
      }
    })
    return ok({ restored: true })
  } catch (e) {
    return fail(
      `Restauration impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}. Aucune donnée n’a été perdue (transaction annulée).`,
      500,
    )
  }
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/

/** Reconvertit les chaînes ISO en Date pour Prisma. */
function reviver(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    out[k] = typeof v === 'string' && ISO_DATE.test(v) ? new Date(v) : v
  }
  return out
}
