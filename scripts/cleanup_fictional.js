// ============================================================
// Nettoyage : suppression de tout contenu fictif
//  - Publications d'exemple (l'administration publiera les siennes)
//  - Partenaires d'exemple (liste laissée vide pour le moment)
//  - Faux posts Facebook de démonstration (seuls les vrais posts
//    synchronisés depuis la page Facebook resteront)
// Usage : node scripts/cleanup_fictional.js
// ============================================================
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
  const pubs = await db.publication.deleteMany({})
  console.log(`✔ Publications fictives supprimées : ${pubs.count}`)

  const partners = await db.partner.deleteMany({})
  console.log(`✔ Partenaires fictifs supprimés : ${partners.count}`)

  const fb = await db.facebookPost.deleteMany({ where: { id: { startsWith: 'luvhes_accueil_' } } })
  console.log(`✔ Faux posts Facebook supprimés : ${fb.count}`)

  console.log('→ Comptage final :', {
    publications: await db.publication.count(),
    partners: await db.partner.count(),
    fbPosts: await db.facebookPost.count(),
    domains: await db.domain.count(),
    projects: await db.project.count(),
    activities: await db.activity.count(),
    gallery: await db.galleryItem.count(),
  })
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => db.$disconnect())
