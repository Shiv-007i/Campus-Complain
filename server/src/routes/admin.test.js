import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ISSUE_STATUS as S, ROLE } from '@/domain/constants.js'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'
import { csvCell } from './analytics.js'

let admin
let coordinator
let student

beforeAll(async () => {
  await seedDatabase(prisma)
  admin = await signIn(DEMO.ADMIN)
  coordinator = await signIn(DEMO.COORDINATOR)
  student = await signIn(DEMO.STUDENT)
})
afterAll(() => prisma.$disconnect())

const NEW_STAFF = {
  role: ROLE.STAFF,
  identifier: 'STF-011',
  name: 'Meera Joshi',
  email: 'meera.joshi@staff.demo.edu',
  password: 'Welcome@1',
  trade: 'Electrician',
  categoryIds: ['ELEC'],
}

describe('admin endpoints are for admins only', () => {
  it.each(['/api/admin/users', '/api/admin/categories'])('%s', async (url) => {
    expect((await student.get(url)).status).toBe(403)
    expect((await coordinator.get(url)).status).toBe(403)
    expect((await admin.get(url)).status).toBe(200)
  })
})

describe('accounts (P4-02)', () => {
  it('creates staff who can sign in, and never returns the password', async () => {
    const res = await admin.post('/api/admin/users').send(NEW_STAFF)
    expect(res.status).toBe(201)
    expect(JSON.stringify(res.body)).not.toMatch(/password/i)
    const login = await signIn([NEW_STAFF.identifier, NEW_STAFF.password])
    expect((await login.get('/api/auth/me')).body.data.categoryIds).toEqual(['ELEC'])
  })

  it('explains a login ID that is wrong or already used', async () => {
    const wrong = await admin.post('/api/admin/users').send({ ...NEW_STAFF, identifier: 'CRD-1' })
    expect(wrong.body.error.fields).toHaveProperty('identifier')
    const used = await admin
      .post('/api/admin/users')
      .send({ ...NEW_STAFF, email: 'someone.else@staff.demo.edu' })
    expect(used.status).toBe(422)
    expect(used.body.error.fields).toHaveProperty('identifier')
  })

  it('switching an account off ends its session and stops sign-in', async () => {
    const staff = await signIn([NEW_STAFF.identifier, NEW_STAFF.password])
    const { id } = await prisma.user.findUnique({ where: { identifier: NEW_STAFF.identifier } })
    expect((await admin.patch(`/api/admin/users/${id}`).send({ active: false })).status).toBe(200)
    expect((await staff.get('/api/auth/me')).status).toBe(401)
    await expect(signIn([NEW_STAFF.identifier, NEW_STAFF.password])).rejects.toThrow('403')
  })

  it('refuses to switch off the admin, busy staff, or a coordinator with categories', async () => {
    const busy = await prisma.issue.findFirst({ where: { status: S.IN_PROGRESS } })
    const [me, crd] = await Promise.all(
      ['ADM-001', 'CRD-001'].map((identifier) => prisma.user.findUnique({ where: { identifier } })),
    )
    for (const id of [me.id, crd.id, busy.assigneeId]) {
      const res = await admin.patch(`/api/admin/users/${id}`).send({ active: false })
      expect(res.status).toBe(409)
    }
  })

  it('a new password from the admin signs the person out everywhere', async () => {
    const agent = await signIn(DEMO.STUDENT_2)
    const { id } = (await agent.get('/api/auth/me')).body.data
    const res = await admin.post(`/api/admin/users/${id}/password`).send({ password: 'Fresh@1234' })
    expect(res.status).toBe(200)
    expect((await agent.get('/api/auth/me')).status).toBe(401)
    await signIn([DEMO.STUDENT_2[0], 'Fresh@1234'])
  })

  it('changing your own password needs the current one and keeps you signed in', async () => {
    const agent = await signIn([DEMO.STUDENT_2[0], 'Fresh@1234'])
    const wrong = await agent
      .post('/api/auth/password')
      .send({ currentPassword: 'nope', newPassword: 'Another@123' })
    expect(wrong.body.error.fields).toHaveProperty('currentPassword')
    const res = await agent
      .post('/api/auth/password')
      .send({ currentPassword: 'Fresh@1234', newPassword: 'Another@123' })
    expect(res.status).toBe(200)
    expect((await agent.get('/api/auth/me')).status).toBe(200)
  })
})

describe('categories and places (P4-02)', () => {
  it('gives a category to exactly one coordinator, effective at once', async () => {
    const next = await prisma.user.findUnique({ where: { identifier: 'CRD-002' } })
    const res = await admin.patch('/api/admin/categories/ELEC').send({ coordinatorId: next.id })
    expect(res.status).toBe(200)
    const { users } = await prisma.category.findUnique({
      where: { id: 'ELEC' },
      include: { users: { where: { role: ROLE.COORDINATOR } } },
    })
    expect(users.map((u) => u.identifier)).toEqual(['CRD-002'])

    const issue = await prisma.issue.findFirst({
      where: { categoryId: 'ELEC', status: S.REPORTED },
    })
    const verify = (agent) =>
      agent.post(`/api/issues/${issue.code}/transitions`).send({ to: S.VERIFIED, priority: 'HIGH' })
    expect((await verify(coordinator)).status).toBeGreaterThanOrEqual(403)
    expect((await verify(await signIn(['CRD-002', 'Coord@123']))).status).toBe(200)
  })

  it('adds, renames and removes a room, but keeps one with issue history', async () => {
    const floor = await prisma.floor.findFirst()
    const added = await admin
      .post('/api/admin/rooms')
      .send({ code: 'Z-999', name: 'Robotics Lab', floorId: floor.id })
    expect(added.status).toBe(201)
    const url = `/api/admin/rooms/${added.body.data.id}`
    const again = await admin
      .post('/api/admin/rooms')
      .send({ code: 'Z-999', name: 'Copy', floorId: floor.id })
    expect(again.body.error.fields).toHaveProperty('code')
    expect((await admin.patch(url).send({ code: 'Z-998', name: 'Robotics' })).status).toBe(200)
    expect((await admin.delete(url)).status).toBe(200)

    const used = await prisma.issue.findFirst()
    expect((await admin.delete(`/api/admin/rooms/${used.roomId}`)).status).toBe(409)
  })
})

describe('priority change (§5.1)', () => {
  it('moves the deadline from verifiedAt, logs an event, and is refused to students', async () => {
    const issue = await prisma.issue.findFirst({
      where: { status: S.IN_PROGRESS, priority: 'MEDIUM' },
    })
    const url = `/api/issues/${issue.code}/priority`
    const body = { priority: 'LOW', note: 'Not urgent after a site visit' }
    expect((await student.post(url).send(body)).status).toBeGreaterThanOrEqual(403)
    const res = await admin.post(url).send(body)
    expect(res.status).toBe(200)
    expect(new Date(res.body.data.resolutionDeadline) - issue.verifiedAt).toBe(7 * 86_400_000)
    expect(res.body.data.events.at(-1).type).toBe('PRIORITY_CHANGED')
  })
})

describe('analytics and CSV (P4-03, P4-04)', () => {
  it('counts match the database, and a coordinator sees only their categories', async () => {
    const { data } = (await admin.get('/api/analytics?days=180')).body
    const reported = await prisma.issue.count({
      where: { reportedAt: { gte: new Date(Date.now() - 180 * 86_400_000) } },
    })
    expect(data.current.reported).toBe(reported)
    expect(data.trend.reduce((sum, point) => sum + point.reported, 0)).toBe(reported)

    const own = (await (await signIn(['CRD-003', 'Coord@123'])).get('/api/analytics')).body.data
    expect(own.categories.map((c) => c.id)).toEqual(['FURN'])
    expect((await student.get('/api/analytics')).status).toBe(403)
  })

  it('exports one line per issue', async () => {
    const res = await admin.get('/api/analytics/issues.csv?days=180')
    expect(res.headers['content-type']).toMatch(/text\/csv/)
    expect(res.headers['content-disposition']).toMatch(/attachment; filename=campusfix-issues/)
    expect(res.text).toContain('CF-2026-')
    expect((await student.get('/api/analytics/issues.csv')).status).toBe(403)
  })

  it('writes cells that Excel cannot run or mangle', () => {
    expect(csvCell('=1+1')).toBe("'=1+1")
    expect(csvCell('Fan, "loud"')).toBe('"Fan, ""loud"""')
    expect(csvCell('2599900000001')).toBe('"=""2599900000001"""')
    expect(csvCell(null)).toBe('')
  })
})

describe('admin: hostile input', () => {
  it('answers with 4xx or an empty page, never a server error', async () => {
    expect((await admin.get('/api/admin/users?role=constructor')).status).toBe(200)
    expect((await admin.get('/api/admin/users?page=1e30')).status).toBe(200)
    const res = await admin.post('/api/admin/users').send({
      role: 'STAFF',
      identifier: 'STF-777',
      name: 'Test Person',
      email: 'test.person@demo.edu',
      trade: 'Electrician',
      password: 'Tester@12345',
      categoryIds: ['NOPE'],
    })
    expect(res.status).toBe(422)
    expect(res.body.error.fields.categoryIds).toBeTruthy()
  })
})
