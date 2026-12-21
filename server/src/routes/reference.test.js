import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { CATEGORIES } from '@/domain/constants.js'
import { buildLocations } from '@/mocks/data/locations.js'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, app, signIn } from '../test/helpers.js'

let student
beforeAll(async () => {
  await seedDatabase(prisma)
  student = await signIn(DEMO.STUDENT)
})
afterAll(() => prisma.$disconnect())

describe('categories, locations and staff (P2-04)', () => {
  it('needs a signed-in user', async () => {
    expect((await request(app).get('/api/categories')).status).toBe(401)
  })

  it('lists the seven categories with their coordinator and icon (§7.4)', async () => {
    const res = await student.get('/api/categories')
    expect(res.status).toBe(200)
    const byId = Object.fromEntries(res.body.data.map((c) => [c.id, c]))
    for (const cat of CATEGORIES) {
      expect(byId[cat.id]).toMatchObject({
        name: cat.name,
        icon: cat.icon,
        coordinatorId: cat.coordinatorId,
      })
    }
  })

  it('returns the location tree in the same order and shape as Phase 1 (§7.3)', async () => {
    const res = await student.get('/api/locations')
    expect(res.status).toBe(200)
    expect(res.body.data).toEqual(buildLocations())
  })

  it('shows staff load to coordinators only', async () => {
    expect((await student.get('/api/users/staff')).status).toBe(403)
    const coord = await signIn(DEMO.COORDINATOR)
    const res = await coord.get('/api/users/staff')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(10)
    const ravi = res.body.data.find((s) => s.identifier === 'STF-001')
    const expected = await prisma.issue.count({
      where: { assigneeId: ravi.id, status: { notIn: ['CLOSED', 'REJECTED', 'WITHDRAWN'] } },
    })
    expect(ravi.openAssignments).toBe(expected)
  })
})
