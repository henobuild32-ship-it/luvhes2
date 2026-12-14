/** Supprime toutes les données de test (posts simulés + messages de contact). */
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
  const p = await db.facebookPost.deleteMany({ where: { id: { startsWith: 'test_post' } } })
  const c = await db.contactMessage.deleteMany({})
  console.log(`Posts de test supprimés : ${p.count}, messages de contact supprimés : ${c.count}`)
  console.log('Posts restants :', await db.facebookPost.count())
}

main().finally(() => db.$disconnect())
