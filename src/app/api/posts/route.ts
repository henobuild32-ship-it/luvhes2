import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { syncIfStale } from '@/lib/facebook'

export const dynamic = 'force-dynamic'

// Liste publique des publications Facebook synchronisées.
// Déclenche une resynchronisation automatique si les données sont périmées.
export async function GET() {
  try {
    await syncIfStale(10)
    const posts = await db.facebookPost.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return NextResponse.json({ ok: true, posts })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Erreur inconnue', posts: [] },
      { status: 500 },
    )
  }
}
