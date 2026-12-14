import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { fail, ok, requireAuth } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

// Statistiques du tableau de bord : comptés en direct depuis la base.
// Les graphiques par mois se basent sur les données réellement saisies.
export async function GET(req: NextRequest) {
  const auth = await requireAuth(undefined, req)
  if (!auth.ok) return auth.res

  try {
    const [
      projectsAll,
      activities,
      beneficiaries,
      volunteers,
      partners,
      publications,
      gallery,
      messages,
      messagesUnread,
      donationsAll,
      usersCount,
      eventsCount,
      documentsCount,
      domainsCount,
    ] = await Promise.all([
      db.project.findMany({ select: { status: true, category: true, budget: true } }),
      db.activity.count(),
      db.beneficiary.count(),
      db.volunteer.findMany({ select: { status: true, createdAt: true } }),
      db.partner.count(),
      db.publication.count(),
      db.galleryItem.count(),
      db.contactMessage.count(),
      db.contactMessage.count({ where: { read: false } }),
      db.donation.findMany({
        select: { amount: true, currency: true, status: true, date: true },
      }),
      db.user.count(),
      db.event.count(),
      db.document.count(),
      db.domain.count(),
    ])

    const projectsByStatus = { PREPARATION: 0, EN_COURS: 0, TERMINE: 0, SUSPENDU: 0 }
    for (const p of projectsAll) {
      if (p.status in projectsByStatus) projectsByStatus[p.status as keyof typeof projectsByStatus]++
    }
    const projectsByCategory: Record<string, number> = {}
    for (const p of projectsAll) {
      const c = p.category || 'Non classé'
      projectsByCategory[c] = (projectsByCategory[c] || 0) + 1
    }

    const volunteersByStatus = { EN_ATTENTE: 0, APPROUVEE: 0, REJETEE: 0 }
    for (const v of volunteers) {
      if (v.status in volunteersByStatus) volunteersByStatus[v.status as keyof typeof volunteersByStatus]++
    }

    const donationsByStatus = { EN_ATTENTE: 0, VERIFIE: 0, REJETE: 0 }
    const verifiedByCurrency: Record<string, number> = {}
    for (const d of donationsAll) {
      if (d.status in donationsByStatus) donationsByStatus[d.status as keyof typeof donationsByStatus]++
      if (d.status === 'VERIFIE') {
        verifiedByCurrency[d.currency] = (verifiedByCurrency[d.currency] || 0) + d.amount
      }
    }

    // Dons vérifiés par mois (12 derniers mois) en USD + autres devises à part
    const months: { key: string; label: string }[] = []
    const now = new Date()
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
      })
    }
    const donationsByMonth = months.map((m) => {
      let usd = 0
      let cdf = 0
      let eur = 0
      for (const d of donationsAll) {
        if (d.status !== 'VERIFIE') continue
        const k = `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, '0')}`
        if (k !== m.key) continue
        if (d.currency === 'USD') usd += d.amount
        else if (d.currency === 'CDF') cdf += d.amount
        else eur += d.amount
      }
      return { month: m.label, usd, cdf, eur }
    })

    // Bénévoles par mois (candidatures reçues)
    const volunteersByMonth = months.map((m) => ({
      month: m.label,
      count: volunteers.filter((v) => {
        const k = `${v.createdAt.getFullYear()}-${String(v.createdAt.getMonth() + 1).padStart(2, '0')}`
        return k === m.key
      }).length,
    }))

    // Bénéficiaires par catégorie
    const beneficiariesRows = await db.beneficiary.findMany({ select: { category: true } })
    const beneficiariesByCategory: Record<string, number> = {}
    for (const b of beneficiariesRows) {
      beneficiariesByCategory[b.category] = (beneficiariesByCategory[b.category] || 0) + 1
    }

    return ok({
      stats: {
        totals: {
          projects: projectsAll.length,
          projectsInProgress: projectsByStatus.EN_COURS,
          projectsCompleted: projectsByStatus.TERMINE,
          activities,
          beneficiaries,
          volunteers: volunteers.length,
          volunteersPending: volunteersByStatus.EN_ATTENTE,
          partners,
          publications,
          gallery,
          messages,
          messagesUnread,
          users: usersCount,
          events: eventsCount,
          documents: documentsCount,
          domains: domainsCount,
        },
        projectsByStatus,
        projectsByCategory,
        volunteersByStatus,
        donationsByStatus,
        verifiedByCurrency,
        donationsByMonth,
        volunteersByMonth,
        beneficiariesByCategory,
      },
    })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Erreur de calcul des statistiques.', 500)
  }
}
