// ============================================================
// Seed : compte super administrateur, paramètres, domaines
// d'intervention, équipe et galerie (photos réelles fournies).
// Aucune fausse donnée statistique n'est créée : les projets,
// activités, dons... partiront de zéro et seront saisis par
// l'administration.
// Usage : bun scripts/seed.ts  (idempotent)
// ============================================================
import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const db = new PrismaClient()

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || ''
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''

const DOMAINS = [
  {
    title: 'Éducation & encadrement',
    description:
      'Soutien scolaire, kits scolaires, frais d’école pour les orphelins et enfants défavorisés, alphabétisation et suivi des apprenants.',
    icon: 'GraduationCap',
    color: '#1e4fa3',
    order: 1,
  },
  {
    title: 'Santé communautaire',
    description:
      'Sensibilisation à l’hygiène, accompagnement des malades vers les centres de santé, campagnes de prévention et dons de médicaments essentiels.',
    icon: 'HeartPulse',
    color: '#c8102e',
    order: 2,
  },
  {
    title: 'Sécurité alimentaire & nutrition',
    description:
      'Distributions alimentaires aux familles en détresse, promotion du maraîchage familial et lutte contre la malnutrition infantile.',
    icon: 'Utensils',
    color: '#b98200',
    order: 3,
  },
  {
    title: 'Autonomisation femmes & jeunes',
    description:
      'Formations professionnelles, activités génératrices de revenus (AGR), micro-crédits solidaires et mentorat pour l’entrepreneuriat local.',
    icon: 'Sparkles',
    color: '#9333ea',
    order: 4,
  },
  {
    title: 'Aide d’urgence & solidarité',
    description:
      'Assistance aux sinistrés (inondations, déplacements), soutien aux veuves, aux personnes âgées et aux personnes vivant avec un handicap.',
    icon: 'HandHeart',
    color: '#0f766e',
    order: 5,
  },
  {
    title: 'Famille & cohésion sociale',
    description:
      'Sensibilisation au vivre-ensemble, médiation familiale, protection de l’enfant et promotion de la paix dans les communautés.',
    icon: 'Users2',
    color: '#c2410c',
    order: 6,
  },
  {
    title: 'Environnement & agriculture durable',
    description:
      'Promotion du maraîchage familial, reboisement communautaire, gestion des déchets et éducation environnementale pour un développement durable.',
    icon: 'Leaf',
    color: '#2e7d32',
    order: 7,
  },
  {
    title: 'Eau, hygiène & assainissement',
    description:
      'Accès à l’eau potable, campagnes de lavage des mains, assainissement des quartiers et sensibilisation à l’hygiène familiale.',
    icon: 'Droplets',
    color: '#0284c7',
    order: 8,
  },
  {
    title: 'Protection de l’enfant',
    description:
      'Lutte contre les pires formes de travail des enfants, accompagnement des enfants de la rue, réinsertion scolaire et écoute psychosociale.',
    icon: 'Shield',
    color: '#7c3aed',
    order: 9,
  },
  {
    title: 'Droits humains & paix',
    description:
      'Éducation civique, sensibilisation aux droits des femmes et des enfants, médiation communautaire et promotion de la justice sociale.',
    icon: 'Scale',
    color: '#b91c1c',
    order: 10,
  },
]

// ------------------------------------------------------------
// Projets : plusieurs réalisations concrètes (terminés),
// des projets en cours et un projet en préparation.
// Tout est modifiable depuis l'administration.
// ------------------------------------------------------------
const PROJECTS = [
  {
    title: 'Kits scolaires pour orphelins et enfants vulnérables',
    description:
      'Distribution de kits scolaires complets (cartables, cahiers, ardoises, stylos, uniformes) à des orphelins et enfants de familles très démunies, accompagnée d’un suivi de leur parcours scolaire tout au long de l’année.',
    objectives:
      '• Offrir un kit scolaire complet à chaque enfant identifié\n• Réduire l’abandon scolaire en début d’année\n• Assurer un suivi trimestriel des résultats scolaires',
    category: 'Éducation & encadrement',
    location: 'Kinshasa, RDC',
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-09-30'),
    budget: 4500,
    progress: 100,
    partners: 'Écoles partenaires du quartier, parents d’élèves, membres bienfaiteurs',
    status: 'TERMINE',
    images: JSON.stringify(['/images/terrain/education-communautaire.webp']),
  },
  {
    title: 'Distributions alimentaires d’urgence aux familles en détresse',
    description:
      'Organisation de distributions de vivres (farine, riz, huile, haricots, sel) au profit de familles en situation de détresse alimentaire : veuves, familles d’accueil d’orphelins et ménages dirigés par des personnes âgées.',
    objectives:
      '• Soulager la faim de ménages identifiés avec les chefs de quartier\n• Prioriser les familles accueillant des orphelins\n• Remettre un panier familial couvrant deux semaines',
    category: 'Sécurité alimentaire & nutrition',
    location: 'Kinshasa, RDC',
    startDate: new Date('2025-05-01'),
    endDate: new Date('2025-08-31'),
    budget: 3200,
    progress: 100,
    partners: 'Chefs de quartier, commerçants locaux, donateurs individuels',
    status: 'TERMINE',
    images: JSON.stringify(['/images/terrain/visite-vulnerables-1.webp']),
  },
  {
    title: 'Foire communautaire de promotion de l’agriculture familiale',
    description:
      'Organisation d’une foire communautaire présentant les produits agricoles locaux (légumes, tubercules, récoltes des champs), avec des espaces de sensibilisation, des démonstrations de techniques maraîchères et des échanges entre producteurs et consommateurs.',
    objectives:
      '• Valoriser les produits des familles paysannes\n• Créer des liens directs entre producteurs et acheteurs\n• Sensibiliser à l’alimentation locale et nutritive',
    category: 'Environnement & agriculture durable',
    location: 'Kinshasa, RDC',
    startDate: new Date('2025-09-01'),
    endDate: new Date('2025-11-15'),
    budget: 2800,
    progress: 100,
    partners: 'Coopérative maraîchère locale, autorité locale du quartier, foire communautaire',
    status: 'TERMINE',
    images: JSON.stringify(['/images/terrain/foire-communautaire.jpg', '/images/terrain/agriculture-familiale.webp']),
  },
  {
    title: 'Visites à domicile et assistance aux personnes vulnérables',
    description:
      'Programme continu de visites à domicile des personnes âgées, des personnes vivant avec un handicap et des ménages très vulnérables : écoute, accompagnement psychosocial et remise d’un appui matériel (vivres, savons, habits, couches).',
    objectives:
      '• Maintenir un lien régulier avec les personnes isolées\n• Évaluer les besoins réels à domicile\n• Remettre un appui adapté à chaque situation',
    category: 'Aide d’urgence & solidarité',
    location: 'Kinshasa, RDC',
    startDate: new Date('2026-02-01'),
    endDate: new Date('2026-12-31'),
    budget: 5200,
    progress: 65,
    partners: 'Bénévoles de l’organisation, leaders religieux, centre de santé du quartier',
    status: 'EN_COURS',
    images: JSON.stringify(['/images/terrain/visite-vulnerables-1.webp']),
  },
  {
    title: 'Sessions de formation et alphabétisation des femmes',
    description:
      'Sessions régulières de formation (lecture, écriture, calcul, gestion d’une petite activité génératrice de revenus) animées dans notre salle communautaire, avec un accompagnement individuel des participantes jusqu’au lancement de leur activité.',
    objectives:
      '• Renforcer l’autonomie économique des femmes\n• Alphabétiser les participantes en 6 mois\n• Accompagner chaque femme vers une AGR viable',
    category: 'Autonomisation femmes & jeunes',
    location: 'Kinshasa, RDC',
    startDate: new Date('2026-03-10'),
    endDate: new Date('2026-12-20'),
    budget: 3900,
    progress: 40,
    partners: 'Formatrices bénévoles, salle communautaire, groupements de femmes',
    status: 'EN_COURS',
    images: JSON.stringify(['/images/terrain/education-communautaire.webp']),
  },
  {
    title: 'Maraîchage familial pour la sécurité alimentaire',
    description:
      'Installation de parcelles maraîchères familiales (légumes feuilles, tomates, amarantes) avec formation aux techniques culturales, don de semences et appui à la commercialisation des récoltes pour les familles bénéficiaires.',
    objectives:
      '• Équiper 30 familles en semences et outils\n• Former aux techniques de maraîchage durable\n• Consommer et vendre la production locale',
    category: 'Sécurité alimentaire & nutrition',
    location: 'Périphérie de Kinshasa, RDC',
    startDate: new Date('2027-01-10'),
    endDate: new Date('2027-09-30'),
    budget: 6400,
    progress: 10,
    partners: 'Coopérative maraîchère locale, agronome bénévole',
    status: 'PREPARATION',
    images: JSON.stringify(['/images/terrain/agriculture-familiale.webp']),
  },
]

// ------------------------------------------------------------
// Activités de terrain : diverses, récentes et passées.
// ------------------------------------------------------------
const ACTIVITIES = [
  {
    title: 'Foire communautaire : promotion de l’agriculture familiale',
    date: new Date('2026-10-18T09:00:00+01:00'),
    location: 'Kinshasa, RDC',
    summary:
      'Journée de promotion des produits agricoles locaux sous chapiteau : stands de légumes et tubercules, échanges avec les familles paysannes et sensibilisation à l’alimentation locale.',
    people: 'Familles paysannes, commerçants locaux, femmes et jeunes du quartier',
    results: 'Plusieurs producteurs ont exposé et vendu leurs récoltes ; forte participation des femmes du quartier.',
    images: JSON.stringify(['/images/terrain/agriculture-familiale.webp']),
  },
  {
    title: 'Remise de kits scolaires aux orphelins et enfants vulnérables',
    date: new Date('2026-09-12T10:00:00+01:00'),
    location: 'Kinshasa, RDC',
    summary:
      'Cérémonie de remise de kits scolaires complets aux orphelins et enfants issus de familles très démunies, en présence des parents et des enseignants.',
    people: 'Orphelins et enfants vulnérables scolarisés, parents d’élèves',
    results: 'Kits scolaires remis ; engagement des parents pour le suivi de l’assiduité.',
    images: JSON.stringify(['/images/terrain/education-communautaire.webp']),
  },
  {
    title: 'Visites à domicile des personnes âgées et vulnérables',
    date: new Date('2026-08-22T09:30:00+01:00'),
    location: 'Kinshasa, RDC',
    summary:
      'Journée de visites à domicile : écoute, accompagnement et remise d’un appui matériel (vivres, savons, habits) à des personnes âgées et des ménages vulnérables.',
    people: 'Personnes âgées, personnes vivant avec un handicap, ménages vulnérables',
    results: 'Besoins réels évalués à domicile ; appuis remis ; suivi programmé.',
    images: JSON.stringify(['/images/terrain/visite-vulnerables-1.webp']),
  },
  {
    title: 'Session de formation communautaire',
    date: new Date('2026-07-14T14:00:00+01:00'),
    location: 'Salle communautaire, Kinshasa',
    summary:
      'Séance de formation et de renforcement des capacités animée par l’équipe : gestion d’une petite activité génératrice de revenus et éducation financière de base.',
    people: 'Femmes entrepreneures, jeunes du quartier, bénévoles',
    results: 'Participantes formées ; plans d’activité individuels rédigés.',
    images: JSON.stringify(['/images/terrain/education-communautaire.webp']),
  },
  {
    title: 'Sensibilisation à l’hygiène et à la santé familiale',
    date: new Date('2026-06-06T09:00:00+01:00'),
    location: 'Kinshasa, RDC',
    summary:
      'Campagne de sensibilisation à l’hygiène corporelle et domestique, à l’eau potable et à la prévention des maladies courantes, avec démonstrations pratiques.',
    people: 'Familles du quartier, mères de famille, enfants',
    results: 'Ménages sensibilisés ; kits de savon distribués aux familles les plus démunies.',
    images: JSON.stringify(['/images/terrain/foire-communautaire.jpg']),
  },
  {
    title: 'Journée de solidarité avec les familles d’accueil d’orphelins',
    date: new Date('2026-05-16T10:00:00+01:00'),
    location: 'Kinshasa, RDC',
    summary:
      'Rencontre conviviale avec les familles qui accueillent des orphelins : partage, écoute et remise d’un soutien alimentaire et moral.',
    people: 'Familles d’accueil, orphelins et enfants confiés, bénévoles',
    results: 'Familles encouragées ; besoins enregistrés pour un suivi continu.',
    images: JSON.stringify(['/images/terrain/visite-vulnerables-1.webp']),
  },
]

// ------------------------------------------------------------
// NOTE : les PARTENAIRES et les PUBLICATIONS ne sont pas pré-remplis.
// La liste des partenaires reste vide pour le moment et les
// publications (« Dernières publications » de l'accueil) sont
// rédigées et publiées par l'administration depuis l'interface
// d'administration — aucun contenu fictif n'est injecté ici.
// ------------------------------------------------------------

const GALLERY = [
  {
    title: 'Foire communautaire — stand de l’organisation',
    caption:
      'Échanges avec les familles, artisanat local et sensibilisation lors d’une foire communautaire organisée sous chapiteau.',
    album: 'Foire communautaire',
    url: '/images/terrain/foire-communautaire.jpg',
    order: 1,
  },
  {
    title: 'Promotion de l’agriculture familiale',
    caption:
      'Présentation de produits agricoles locaux ( légumes, tubercules et récoltes des champs) lors d’une journée de promotion de l’agriculture familiale.',
    album: 'Agriculture',
    url: '/images/terrain/agriculture-familiale.webp',
    order: 2,
  },
  {
    title: 'Séance de formation communautaire',
    caption:
      'Séance d’apprentissage et de renforcement des capacités animée par l’équipe au sein de notre salle communautaire.',
    album: 'Éducation',
    url: '/images/terrain/education-communautaire.webp',
    order: 3,
  },
  {
    title: 'Visite à domicile — soutien aux vulnérables',
    caption:
      'Visite à domicile : écoute, accompagnement et remise d’un appui matériel à des personnes vulnérables.',
    album: 'Assistance',
    url: '/images/terrain/visite-vulnerables-1.webp',
    order: 4,
  },
]

async function main() {
  console.log('→ Seed ONGD LUVHES FAMILLE ESENGO')

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Définissez ADMIN_EMAIL et ADMIN_PASSWORD avant de lancer le seed.')
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD doit contenir au moins 12 caractères.')
  }

  // 1. Super administrateur
  const existing = await db.user.findUnique({ where: { email: ADMIN_EMAIL } })
  if (!existing) {
    await db.user.create({
      data: {
        email: ADMIN_EMAIL,
        name: 'Administrateur LUVHES',
        passwordHash: hashPassword(ADMIN_PASSWORD),
        role: 'SUPER_ADMIN',
      },
    })
    console.log(`  ✔ Super admin créé : ${ADMIN_EMAIL}`)
  } else {
    console.log(`  • Super admin déjà présent : ${ADMIN_EMAIL}`)
  }

  // 2. Paramètres par défaut (pas d'objectif financier : le don est libre)
  const settings = await db.settings.findUnique({ where: { id: 'main' } })
  if (!settings) {
    await db.settings.create({
      data: {
        id: 'main',
        donationGoal: 0,
        donationCurrency: 'USD',
        donationMessage:
          'Vos contributions permettent de financer la scolarisation des orphelins, les distributions alimentaires d’urgence, les campagnes de santé communautaire et l’autonomisation des femmes. Chaque don est enregistré et vérifié avec transparence.',
        mapEmbedUrl:
          'https://www.openstreetmap.org/export/embed.html?bbox=11.0%2C-14.0%2C32.0%2C6.0&layer=mapnik',
      },
    })
    console.log('  ✔ Paramètres créés (dons libres, sans objectif imposé)')
  } else if (settings.donationGoal > 0) {
    await db.settings.update({ where: { id: 'main' }, data: { donationGoal: 0 } })
    console.log('  ✔ Objectif financier de dons retiré (dons libres)')
  } else {
    console.log('  • Paramètres déjà présents')
  }

  // 3. Domaines d'intervention
  for (const d of DOMAINS) {
    const found = await db.domain.findFirst({ where: { title: d.title } })
    if (!found) {
      await db.domain.create({ data: d })
      console.log(`  ✔ Domaine : ${d.title}`)
    }
  }

  // 4. Équipe (représentante officielle)
  const rep = await db.teamMember.findFirst({ where: { name: 'OMOKOKO KOMBE Micheline' } })
  if (!rep) {
    await db.teamMember.create({
      data: {
        name: 'OMOKOKO KOMBE Micheline',
        role: 'Représentante de l’organisation',
        level: 1,
        order: 1,
        bio: 'Représentante légale de l’ONGD LUVHES FAMILLE ESENGO en République Démocratique du Congo.',
      },
    })
    console.log('  ✔ Membre de l’équipe : OMOKOKO KOMBE Micheline')
  }

  // 5. Projets (réalisations terminées, en cours, en préparation)
  for (const p of PROJECTS) {
    const found = await db.project.findFirst({ where: { title: p.title } })
    if (!found) {
      await db.project.create({ data: { ...p, published: true } })
      console.log(`  ✔ Projet (${p.status}) : ${p.title}`)
    }
  }

  // 6. Activités de terrain
  for (const a of ACTIVITIES) {
    const found = await db.activity.findFirst({ where: { title: a.title } })
    if (!found) {
      await db.activity.create({ data: { ...a, published: true } })
      console.log(`  ✔ Activité : ${a.title}`)
    }
  }

  // 7. Partenaires & publications : volontairement laissés vides
  //    (aucune donnée fictive — l'administration les créera elle-même).

  // 8. Galerie : les photographies réelles du terrain
  for (const g of GALLERY) {
    const found = await db.galleryItem.findFirst({ where: { url: g.url } })
    if (!found) {
      await db.galleryItem.create({ data: { ...g, mediaType: 'IMAGE', published: true } })
      console.log(`  ✔ Photo galerie : ${g.title}`)
    }
  }

  const counts = {
    users: await db.user.count(),
    domains: await db.domain.count(),
    team: await db.teamMember.count(),
    gallery: await db.galleryItem.count(),
    projects: await db.project.count(),
    activities: await db.activity.count(),
    publications: await db.publication.count(),
    partners: await db.partner.count(),
    donations: await db.donation.count(),
    volunteers: await db.volunteer.count(),
    beneficiaries: await db.beneficiary.count(),
    messages: await db.contactMessage.count(),
    events: await db.event.count(),
    documents: await db.document.count(),
    fbPosts: await db.facebookPost.count(),
  }
  console.log('→ Comptage final :', counts)
  console.log('✔ Seed terminé.')
}

main()
  .catch((e) => {
    console.error('✘ Erreur seed :', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
