import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { seedDatabase } from './seedDatabase.js'

const NOW = new Date('2026-12-22T06:30:00.000Z')

beforeAll(async () => {
  await seedDatabase(prisma, NOW)
})
afterAll(async () => {
  await prisma.$disconnect()
})

describe('seedDatabase (P2-02)', () => {
  it('loads the same demo users as Phase 1, with hashed passwords', async () => {
    expect(await prisma.user.count({ where: { role: 'STUDENT' } })).toBe(85)
    expect(await prisma.user.count()).toBe(101)
    const aarav = await prisma.user.findUnique({ where: { identifier: '2599900000001' } })
    expect(aarav.name).toBe('Aarav Mehta')
    expect(aarav.passwordHash).toMatch(/^\$2b\$/)
    expect(aarav.passwordHash).not.toContain('Student@123')
  })

  it('gives the curated demo student exactly seven issues (§8.3)', async () => {
    const statuses = (
      await prisma.issue.findMany({ where: { reporterId: 'stu_001' }, select: { status: true } })
    ).map((i) => i.status)
    expect(statuses.sort()).toEqual(
      ['ASSIGNED', 'CLOSED', 'IN_PROGRESS', 'REJECTED', 'REPORTED', 'REPORTED', 'RESOLVED'].sort(),
    )
  })

  it('links coordinators to their categories and keeps duplicate links', async () => {
    const crd = await prisma.user.findUnique({
      where: { identifier: 'CRD-005' },
      include: { categories: true },
    })
    expect(crd.categories.map((c) => c.id).sort()).toEqual(['CLEQ', 'ITNW', 'OTHR'])
    expect(
      await prisma.issue.count({
        where: { rejectReason: 'DUPLICATE', duplicateOfId: { not: null } },
      }),
    ).toBeGreaterThanOrEqual(2)
  })

  it('continues issue numbering after the seeded issues', async () => {
    const max = await prisma.issue.aggregate({ _max: { seq: true } })
    const [{ nextval }] =
      await prisma.$queryRaw`SELECT nextval(pg_get_serial_sequence('"Issue"', 'seq'))::int AS nextval`
    expect(nextval).toBe(max._max.seq + 1)
  })

  it('can run twice (reseed wipes the old rows first)', async () => {
    await seedDatabase(prisma, NOW)
    expect(await prisma.issue.count()).toBe(60)
  })
})
