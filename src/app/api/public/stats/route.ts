import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Chiffres clés publics : comptés en direct depuis la base de données
// (aucune statistique inventée). Le total des dons n'inclut que les
// contributions vérifiées.
export async function GET() {
  try {
    const [
      projects,
      activities,
      domains,
      gallery,
      partners,
      team,
      publications,
      verifiedDonations,
      settings,
    ] = await Promise.all([
      db.project.count({ where: { published: true } }),
      db.activity.count({ where: { published: true } }),
      db.domain.count({ where: { published: true } }),
      db.galleryItem.count({ where: { published: true } }),
      db.partner.count({ where: { published: true } }),
      db.teamMember.count({ where: { published: true } }),
      db.publication.count({ where: { published: true } }),
      db.donation.aggregate({ where: { status: 'VERIFIE' }, _sum: { amount: true } }),
      db.settings.findUnique({ where: { id: 'main' } }),
    ])

    const raised = verifiedDonations._sum.amount || 0

    return NextResponse.json({
      ok: true,
      stats: {
        projects,
        activities,
        domains,
        gallery,
        partners,
        team,
        publications,
        raised,
        currency: settings?.donationCurrency || 'USD',
        donationMessage: settings?.donationMessage || null,
        mapEmbedUrl: settings?.mapEmbedUrl || null,
      },
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Erreur inconnue' },
      { status: 500 },
    )
  }
}
