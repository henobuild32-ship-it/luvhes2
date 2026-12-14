/** Insère les visuels de départ (remplacés automatiquement par les vraies
 * publications Facebook dès la première synchronisation de la page). */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

const DAY = 24 * 3600 * 1000
const now = Date.now()

const POSTS = [
  {
    id: 'luvhes_accueil_1',
    message:
      'L’école, une joie pour tous les enfants ❤️ Ensemble pour l’éducation en RDC. #LUVHES #ESENGO #Famille',
    daysAgo: 2,
    media: ['/images/accueil/fb-4.jpg', '/images/accueil/fb-1.jpg'],
  },
  {
    id: 'luvhes_accueil_2',
    message:
      'Un repas partagé, un sourire retrouvé 🍚 La solidarité au quotidien avec les familles. #LUVHES',
    daysAgo: 5,
    media: ['/images/accueil/fb-2.jpg'],
  },
  {
    id: 'luvhes_accueil_3',
    message:
      'Fier·es de notre communauté 🤝 L’union fait la force — Esengo (la joie) pour toutes les familles. #ESENGO',
    daysAgo: 9,
    media: ['/images/accueil/fb-3.jpg'],
  },
  {
    id: 'luvhes_accueil_4',
    message:
      'Autonomiser les femmes, c’est élever toute la communauté 💪 #LUVHES #FamilleEsengo',
    daysAgo: 13,
    media: ['/images/accueil/fb-5.jpg', '/images/accueil/fb-6.jpg'],
  },
  {
    id: 'luvhes_accueil_5',
    message: 'L’eau et l’hygiène pour tous 💧 #Santé #Communauté #LUVHES',
    daysAgo: 18,
    media: ['/images/accueil/fb-7.jpg'],
  },
  {
    id: 'luvhes_accueil_6',
    message:
      'Nos activités de maraîchage au service de la sécurité alimentaire des familles 🌱 #LUVHES2026',
    daysAgo: 24,
    media: ['/images/accueil/fb-8.jpg'],
  },
]

async function main() {
  for (const p of POSTS) {
    await db.facebookPost.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        message: p.message,
        createdAt: new Date(now - p.daysAgo * DAY),
        permalink: 'https://www.facebook.com/people/ONGD-LUVHES-FAMILLE-ESENGO/61567805519174/',
        postType: 'photo',
        mediaType: 'photo',
        thumbnail: p.media[0],
        mediaUrls: JSON.stringify(p.media),
        videoUrl: null,
        rawJson: JSON.stringify({ seed: 'accueil' }),
      },
      update: {
        message: p.message,
        thumbnail: p.media[0],
        mediaUrls: JSON.stringify(p.media),
      },
    })
  }
  console.log('Posts en base :', await db.facebookPost.count())
}

main().finally(() => db.$disconnect())
