import { existsSync } from 'node:fs'
import path from 'node:path'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, app, signIn } from '../test/helpers.js'

// The first bytes of a JPEG are enough for the server's type check.
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)])
const NOT_AN_IMAGE = Buffer.from('MZ this is really a program')

let student, other, coord
beforeAll(async () => {
  await seedDatabase(prisma)
  student = await signIn(DEMO.STUDENT_2)
  other = await signIn(DEMO.STUDENT)
  coord = await signIn(DEMO.COORDINATOR)
})
afterAll(() => prisma.$disconnect())

/** A valid report form (§7.1) for Lab Complex C, room C-204. */
function report(agent, { photo = JPEG, title = 'Projector flickers in C-204 lab' } = {}) {
  const req = agent
    .post('/api/issues')
    .field('categoryId', 'ELEC')
    .field('blockId', 'blk_c')
    .field('floorId', 'fl_c_2')
    .field('roomId', 'rm_c_204')
    .field('title', title)
    .field('description', 'The ceiling light flickers every few seconds during the lab session.')
    .field('urgency', 'HIGH')
    .field('consent', 'true')
  return photo
    ? req.attach('photos[]', photo, { filename: 'a.jpg', contentType: 'image/jpeg' })
    : req
}

describe('hostile requests', () => {
  it('takes photos only from uploaded files, never from the body', async () => {
    const res = await student.post('/api/issues').send({
      categoryId: 'ELEC',
      blockId: 'blk_c',
      floorId: 'fl_c_2',
      roomId: 'rm_c_204',
      title: 'A photo that is not a file',
      description: 'This request describes a photo instead of uploading one to the server.',
      urgency: 'HIGH',
      consent: true,
      photos: [{ type: 'image/jpeg', size: 5, ext: 'html', buffer: '<h1>x</h1>' }],
    })
    expect(res.status).toBe(422)
    expect(res.body.error.fields.photos).toBeTruthy()
  })

  it.each([
    ['/api/issues?q=%00', 400],
    ['/api/issues/%00', 400],
    ['/api/issues?sort=__proto__', 200],
    ['/api/issues?page=1e400', 200],
  ])('answers %s with %i, not a server error', async (url, status) => {
    expect((await student.get(url)).status).toBe(status)
  })

  it.each(['%', '_', '.', '(', '[', '*', '\\'])(
    'treats %s in a search as a plain character',
    async (q) => {
      const res = await student.get(`/api/issues?scope=public&q=${encodeURIComponent(q)}`)
      expect(res.status).toBe(200)
      for (const { code, title, location } of res.body.data) {
        expect([code, title, ...Object.values(location)].join(' ')).toContain(q)
      }
    },
  )

  it('counts a line break in an upload as one character, as the form does', async () => {
    const res = await report(student, { photo: null }).field(
      'locationDetail',
      'a\r\n'.repeat(39) + 'ab',
    )
    expect(res.body.error.fields.photos).toBeTruthy() // the only thing wrong with it
    expect(res.body.error.fields.locationDetail).toBeUndefined()
  })

  it('refuses an upload it cannot read', async () => {
    const res = await student
      .post('/api/issues')
      .set('Content-Type', 'multipart/form-data')
      .send('nonsense')
    expect(res.status).toBe(400)
  })
})

describe('issues: list, detail, create, edit (P2-05)', () => {
  it('lists my complaints with the §12 envelope and paging meta', async () => {
    const res = await other.get('/api/issues?scope=mine')
    expect(res.status).toBe(200)
    expect(res.body.meta).toMatchObject({ page: 1, pageSize: 20, total: 7 })
    expect(res.body.data.every((i) => i.reporterId === 'stu_001')).toBe(true)
  })

  it('hides the reporter from other students in the public feed (§3.1)', async () => {
    const res = await student.get('/api/issues?scope=public&pageSize=100')
    const aaravs = res.body.data.filter((i) => i.code === 'CF-2026-0105')
    expect(aaravs).toHaveLength(1)
    expect(aaravs[0].reporter).toBeNull()
    expect(aaravs[0].reporterId).toBeUndefined()
  })

  it('gives a coordinator only their own categories in the queue', async () => {
    const res = await coord.get('/api/issues?pageSize=100')
    expect(res.body.data.length).toBeGreaterThan(0)
    expect(res.body.data.every((i) => i.categoryId === 'ELEC')).toBe(true)
  })

  it('filters overdue issues with the shared SLA rules and sorts by deadline', async () => {
    const res = await coord.get('/api/issues?deadline=overdue&sort=deadline')
    expect(res.status).toBe(200)
    const deadlines = res.body.data.map((i) => i.resolutionDeadline ?? i.verificationDeadline)
    expect([...deadlines].sort()).toEqual(deadlines)
  })

  it('opens an issue by its code with timeline and comments, reporter masked', async () => {
    const res = await student.get('/api/issues/CF-2026-0105')
    expect(res.status).toBe(200)
    expect(res.body.data.events.length).toBeGreaterThan(0)
    expect(res.body.data.events.some((e) => e.actor.name === 'Aarav Mehta')).toBe(false)
    expect((await student.get('/api/issues/CF-2026-9999')).status).toBe(404)
  })

  it('creates a report with a photo, a new code, a timeline event and a notification', async () => {
    const res = await report(student)
    expect(res.status).toBe(201)
    const issue = res.body.data
    expect(issue.code).toMatch(/^CF-\d{4}-0161$/)
    expect(issue.status).toBe('REPORTED')
    expect(issue.location.label).toBe('C-204 · Data Science Lab')
    expect(issue.events.map((e) => e.type)).toEqual(['CREATED'])
    expect(issue.photos[0].url).toMatch(/^\/uploads\/issues\/.+\.jpg$/)
    expect(
      existsSync(path.resolve('uploads-test', 'issues', path.basename(issue.photos[0].url))),
    ).toBe(true)
    const photo = await request(app).get(issue.photos[0].url)
    expect(photo.status).toBe(200)
    expect(photo.headers['cross-origin-resource-policy']).toBe('cross-origin')
    expect(
      await prisma.notification.count({ where: { userId: 'crd_001', issueId: issue.id } }),
    ).toBe(1)
  })

  it('refuses a report without a photo, or with a file that is not an image', async () => {
    const none = await report(student, { photo: null })
    expect(none.status).toBe(422)
    expect(none.body.error.fields.photos).toBeTruthy()
    const fake = await report(student, { photo: NOT_AN_IMAGE })
    expect(fake.status).toBe(422)
    expect(fake.body.error.fields.photos).toMatch(/JPG, PNG or WebP/)
  })

  it('refuses a room that is not on the chosen floor (no free-text locations)', async () => {
    const res = await student
      .post('/api/issues')
      .field('categoryId', 'ELEC')
      .field('blockId', 'blk_a')
      .field('floorId', 'fl_a_1')
      .field('roomId', 'rm_c_204')
      .field('title', 'Wrong room combination')
      .field('description', 'This room does not belong to the chosen block and floor.')
      .field('consent', 'true')
      .attach('photos[]', JPEG, 'a.jpg')
    expect(res.status).toBe(422)
    expect(res.body.error.fields.roomId).toBeTruthy()
  })

  it('stops a student at 5 reports awaiting verification (§7.6)', async () => {
    const waiting = await prisma.issue.count({
      where: { reporterId: 'stu_002', status: 'REPORTED' },
    })
    for (let i = waiting; i < 5; i += 1) expect((await report(student)).status).toBe(201)
    const res = await report(student)
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('LIMIT_REACHED')
  })

  it('keeps the limit and gives every report its own code when many arrive at once', async () => {
    const eager = await signIn(['2599900000003', 'Student@123'])
    const waiting = await prisma.issue.count({
      where: { reporterId: 'stu_003', status: 'REPORTED' },
    })
    const sent = await Promise.all(Array.from({ length: 7 }, () => report(eager)))
    const created = sent.filter((res) => res.status === 201)
    expect(created).toHaveLength(5 - waiting)
    expect(sent.filter((res) => res.status === 409)).toHaveLength(7 - created.length)
    expect(new Set(created.map((res) => res.body.data.code)).size).toBe(created.length)
  })

  it('only coordinators are refused when reporting', async () => {
    expect((await report(coord)).status).toBe(403)
  })

  it('lets the reporter edit while REPORTED, with an EDITED event', async () => {
    const mine = await student.get('/api/issues?scope=mine&status=REPORTED')
    const code = mine.body.data[0].code
    const res = await student
      .patch(`/api/issues/${code}`)
      .send({ title: 'Projector flickers badly' })
    expect(res.status).toBe(200)
    expect(res.body.data.title).toBe('Projector flickers badly')
    expect(res.body.data.events.at(-1).type).toBe('EDITED')
    expect(
      (await other.patch(`/api/issues/${code}`).send({ title: 'Not mine at all' })).status,
    ).toBe(403)
  })

  it('refuses edits once the issue is past REPORTED', async () => {
    const res = await other.patch('/api/issues/CF-2026-0105').send({ title: 'Too late to edit' })
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('INVALID_TRANSITION')
  })

  it('suggests open similar reports in the same room (§7.5)', async () => {
    const res = await other.get('/api/issues/similar?categoryId=ELEC&roomId=rm_c_204')
    expect(res.status).toBe(200)
    expect(res.body.data.length).toBeGreaterThan(0)
    expect((await coord.get('/api/issues/similar?categoryId=ELEC&roomId=rm_c_204')).status).toBe(
      403,
    )
  })
})
