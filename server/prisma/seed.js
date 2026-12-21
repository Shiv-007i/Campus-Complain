import { prisma } from '../src/db.js'
import { seedDatabase } from '../src/seed/seedDatabase.js'

// Run with `npm run db:seed` (Prisma calls this file; see "prisma.seed" in package.json).
try {
  const counts = await seedDatabase(prisma)
  console.info(
    `Seeded ${counts.users} users, ${counts.issues} issues and ${counts.events} timeline events.`,
  )
} finally {
  await prisma.$disconnect()
}
