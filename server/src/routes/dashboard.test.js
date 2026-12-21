import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'

let aarav, ishita, coord, admin
beforeAll(async () => {
  await seedDatabase(prisma)
  ;[aarav, ishita, coord, admin] = await Promise.all([
    signIn(DEMO.STUDENT),
    signIn(DEMO.STUDENT_2),
    signIn(DEMO.COORDINATOR),
    signIn(DEMO.ADMIN),
  ])
})
afterAll(() => prisma.$disconnect())

describe('notifications (P2-08)', () => {
  it('lists only my notifications, newest first, with the unread count (§8.3: 2 unread)', async () => {
    const res = await aarav.get('/api/notifications')
    expect(res.status).toBe(200)
    expect(res.body.meta.unreadCount).toBe(2)
    expect(res.body.data.every((n) => n.userId === 'stu_001')).toBe(true)
    const times = res.body.data.map((n) => n.createdAt)
    expect([...times].sort().reverse()).toEqual(times)
  })

  it('marks one read, refuses someone else’s, then marks all read', async () => {
    const list = (await aarav.get('/api/notifications')).body.data
    const unread = list.find((n) => !n.read)
    expect((await ishita.post(`/api/notifications/${unread.id}/read`)).status).toBe(404)
    const one = await aarav.post(`/api/notifications/${unread.id}/read`)
    expect(one.body.data.read).toBe(true)
    const all = await aarav.post('/api/notifications/read-all')
    expect(all.body.data.updated).toBe(1)
    expect((await aarav.get('/api/notifications')).body.meta.unreadCount).toBe(0)
  })
})

describe('dashboards (P2-08, §13.1)', () => {
  it('gives the demo student their counts, attention list, activity and campus feed', async () => {
    const res = await aarav.get('/api/dashboard/student')
    expect(res.status).toBe(200)
    const d = res.body.data
    expect(d.counts.needsAction).toBe(1)
    expect(d.attention.map((a) => a.kind).sort()).toEqual(['ESCALATE', 'OVERDUE', 'RESOLVED'])
    expect(d.recentActivity).toHaveLength(5)
    expect(d.aroundCampus.length).toBeLessThanOrEqual(5)
    expect(d.aroundCampus.every((i) => i.reporter === null)).toBe(true)
  })

  it('gives a coordinator their own categories, escalations level 2 first and staff load', async () => {
    const res = await coord.get('/api/dashboard/coordinator')
    expect(res.status).toBe(200)
    const d = res.body.data
    expect(d.categoryWorkload.map((c) => c.categoryId)).toEqual(['ELEC'])
    expect(d.escalated.every((i) => i.categoryId === 'ELEC')).toBe(true)
    const levels = d.escalated.map((i) => i.escalationLevel)
    expect([...levels].sort((a, b) => b - a)).toEqual(levels)
    expect(d.staffLoad.length).toBeGreaterThan(0)
  })

  it('shows the admin every category and keeps each dashboard to its role', async () => {
    const res = await admin.get('/api/dashboard/coordinator')
    expect(res.body.data.categoryWorkload).toHaveLength(7)
    expect(res.body.data.staffLoad).toHaveLength(10)
    expect((await aarav.get('/api/dashboard/coordinator')).status).toBe(403)
    expect((await coord.get('/api/dashboard/student')).status).toBe(403)
  })
})
