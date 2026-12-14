import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PUBLIC_RESOURCES } from '@/lib/resources'

export const dynamic = 'force-dynamic'

// Lecture publique : uniquement les éléments publiés, sans donnée sensible.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params
  const model = PUBLIC_RESOURCES[resource]
  if (!model) {
    return NextResponse.json({ ok: false, error: 'Ressource inconnue.' }, { status: 404 })
  }

  try {
    const delegate = (db as unknown as Record<string, { findMany: (args: unknown) => Promise<unknown[]> }>)[model]
    const url = new URL(req.url)

    // Filtres simples autorisés selon la ressource
    const where: Record<string, unknown> = { published: true }
    if (resource === 'gallery' && url.searchParams.get('album')) {
      where.album = url.searchParams.get('album')
    }
    if (resource === 'projects' && url.searchParams.get('status')) {
      where.status = url.searchParams.get('status')
    }
    if (resource === 'publications' && url.searchParams.get('type')) {
      where.type = url.searchParams.get('type')
    }

    const take = Math.min(Number(url.searchParams.get('take')) || 200, 200)
    const items = await delegate.findMany({
      where,
      orderBy: resource === 'activities'
        ? [{ date: 'desc' }]
        : resource === 'events'
          ? [{ startDate: 'desc' }]
          : resource === 'gallery'
            ? [{ order: 'asc' }, { createdAt: 'desc' }]
            : [{ createdAt: 'desc' }],
      take,
    })

    return NextResponse.json({ ok: true, items })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Erreur inconnue' },
      { status: 500 },
    )
  }
}
