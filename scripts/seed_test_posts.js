/** Insère des publications Facebook factices (test du rendu du feed et de la galerie). */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

const now = Date.now()

const POSTS = [
  {
    id: 'test_post_1',
    message:
      '🎉 Journée de distribution de kits scolaires aux enfants de la commune ! Merci à tous nos donateurs qui rendent ces moments possibles. Ensemble pour l’éducation ! #LUVHES #ESENGO',
    daysAgo: 1,
    media: ['/images/demo/test-1.jpg', '/images/demo/test-2.jpg'],
    type: 'photo',
  },
  {
    id: 'test_post_2',
    message:
      '❤️ Nos équipes étaient auprès des familles vulnérables ce week-end : consultations de santé, sensibilisation à l’hygiène et soutien alimentaire.',
    daysAgo: 3,
    media: ['/images/demo/test-3.jpg'],
    type: 'photo',
  },
  {
    id: 'test_post_3',
    message: '📣 Réunion de coordination avec les responsables communautaires — planification des activités 2026. LUVHES 2026 !',
    daysAgo: 6,
    media: [],
    type: 'status',
  },
]

async function main() {
  for (const p of POSTS) {
    const createdAt = new Date(now - p.daysAgo * 24 * 3600 * 1000)
    await db.facebookPost.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        message: p.message,
        createdAt,
        permalink: 'https://www.facebook.com/luvhes',
        postType: p.type,
        mediaType: p.media.length > 0 ? 'photo' : 'none',
        thumbnail: p.media[0] || null,
        mediaUrls: JSON.stringify(p.media),
        videoUrl: null,
      },
      update: {},
    })
  }
  // marque la synchro comme récente pour éviter la purge par syncIfStale
  await db.settings.update({
    where: { id: 'main' },
    data: { lastSyncAt: new Date(), lastSyncStatus: 'ok' },
  })
  const count = await db.facebookPost.count()
  console.log('Posts en base :', count)
}

main().finally(() => db.$disconnect())
