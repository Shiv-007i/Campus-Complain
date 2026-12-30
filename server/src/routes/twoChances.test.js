import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { sendDeadlineAlerts } from '../jobs.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'

// The rule of two chances, the admin's desk and the student's review (D-028).
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(100, 1)])
const REASON = 'Nobody has come and the light is still broken.'
const APPLICATION = {
  kind: 'STUDENT_APPLICATION',
  reason: 'PRIVATE-A the light has been broken for two weeks.',
  tried: 'PRIVATE-B I reminded the coordinator two times.',
  wanted: 'PRIVATE-C please send an electrician this week.',
}

let student, other, coord, staff, admin
beforeAll(async () => {
  await seedDatabase(prisma)
  ;[student, other, coord, staff, admin] = await Promise.all([
    signIn(DEMO.STUDENT_2),
    signIn(DEMO.STUDENT),
    signIn(DEMO.COORDINATOR),
    signIn(DEMO.STAFF),
    signIn(DEMO.ADMIN),
  ])
})
afterAll(() => prisma.$disconnect())

const move = (agent, code, body) => agent.post(`/api/issues/${code}/transitions`).send(body)
const send = (agent, code, body) => agent.post(`/api/issues/${code}/escalations`).send(body)
const read = async (agent, code) => (await agent.get(`/api/issues/${code}`)).body.data
/** Moves every clock of the issue back, as if that many hours had passed. */
const pass = async (code, hours) => {
  const { updatedAt, ...clocks } = await prisma.issue.findUnique({
    where: { code },
    select: {
      reportedAt: true,
      verifiedAt: true,
      resolvedAt: true,
      lastEscalatedAt: true,
      updatedAt: true,
    },
  })
  const earlier = Object.entries(clocks)
    .filter(([, at]) => at)
    .map(([field, at]) => [field, new Date(at.getTime() - hours * 3_600_000)])
  await prisma.issue.update({
    where: { code },
    data: { ...Object.fromEntries(earlier), updatedAt },
  })
}
const alertsFor = (userId, code) =>
  prisma.notification.findMany({
    where: { userId, issue: { code } },
    orderBy: { createdAt: 'asc' },
  })

/** A verified issue with Ravi (stf_001) assigned. */
async function assignedIssue(title) {
  const res = await student
    .post('/api/issues')
    .field('categoryId', 'ELEC')
    .field('blockId', 'blk_a')
    .field('floorId', 'fl_a_1')
    .field('roomId', 'rm_a_101')
    .field('title', title)
    .field('description', 'The front tube light does not switch on at all since Monday.')
    .field('consent', 'true')
    .attach('photos[]', JPEG, 'a.jpg')
  const { code } = res.body.data
  await move(coord, code, { to: 'VERIFIED', priority: 'HIGH' })
  await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001' })
  return code
}
async function fix(code) {
  await move(staff, code, { to: 'IN_PROGRESS' })
  await move(staff, code, { to: 'RESOLVED', note: 'Replaced the tube and tested it.' })
}

describe('late work: two reminders, then the student decides', () => {
  let code
  beforeAll(async () => {
    code = await assignedIssue('Tube light dead near the A-101 door')
  })

  it('refuses the admin and a reminder before the deadline', async () => {
    expect((await send(student, code, { reason: REASON })).status).toBe(409)
    expect((await send(student, code, APPLICATION)).status).toBe(409)
  })

  it('gives the coordinator 48 h after each reminder and never alerts the admin', async () => {
    await pass(code, 25)
    const first = await send(student, code, { reason: REASON })
    expect(first.status).toBe(201)
    expect(first.body.data.escalationLevel).toBe(1)
    await pass(code, 47)
    expect((await send(student, code, { reason: REASON })).status).toBe(409)
    await pass(code, 2)
    expect((await send(student, code, APPLICATION)).status).toBe(409) // only one chance used
    expect((await send(student, code, { reason: REASON })).body.data.escalationLevel).toBe(2)
    expect((await alertsFor('crd_001', code)).map((n) => n.title)).toEqual(
      expect.arrayContaining(['Reminder 1 from the student', 'Reminder 2 from the student']),
    )
    expect(await alertsFor('adm_001', code)).toEqual([])
  })

  it('answers all waiting reminders at once', async () => {
    const esc = (await read(coord, code)).escalations.at(-1)
    const res = await coord
      .post(`/api/issues/${code}/escalations/${esc.id}/ack`)
      .send({ note: 'The electrician comes tomorrow.' })
    expect(res.status).toBe(200)
    expect(res.body.data.escalations.every((e) => e.ackAt)).toBe(true)
  })

  it('tells the student once when the 48 h are over', async () => {
    await pass(code, 49)
    await sendDeadlineAlerts()
    await sendDeadlineAlerts()
    const over = (await alertsFor('stu_002', code)).filter(
      (n) => n.title === 'The 48 hours are over',
    )
    expect(over).toHaveLength(1)
    expect(over[0].body).toContain('write to the admin')
  })

  it('needs every part of the application, and takes it only from the reporter', async () => {
    const short = await send(student, code, { ...APPLICATION, tried: 'no' })
    expect(short.status).toBe(422)
    expect(short.body.error.fields.tried).toBeTruthy()
    expect((await send(other, code, APPLICATION)).status).toBe(409)
    expect((await send(coord, code, APPLICATION)).status).toBe(409)
  })

  it('shows the words only to the admin and the writer', async () => {
    const sent = await student
      .post(`/api/issues/${code}/escalations`)
      .field(APPLICATION)
      .attach('photo', JPEG, 'proof.jpg')
    expect(sent.status).toBe(201)
    expect((await send(student, code, APPLICATION)).status).toBe(409) // one at a time

    const seenByAdmin = (await read(admin, code)).escalations.at(-1)
    expect(seenByAdmin).toMatchObject({ reason: APPLICATION.reason, wanted: APPLICATION.wanted })
    expect(seenByAdmin.photoUrl).toMatch(/^\/uploads\//)

    // Nothing private anywhere: issue page, lists, dashboards, alerts, CSV.
    const places = [
      [coord, `/api/issues/${code}`],
      [staff, `/api/issues/${code}`],
      [other, `/api/issues/${code}`],
      [coord, '/api/issues?scope=queue&pageSize=100'],
      [coord, '/api/dashboard/coordinator'],
      [coord, '/api/notifications'],
      [coord, '/api/analytics/issues.csv?days=30'],
      [other, '/api/issues?scope=public&pageSize=100'],
    ]
    for (const [agent, url] of places) {
      const res = await agent.get(url)
      expect(res.status, url).toBe(200)
      expect(res.text, url).not.toMatch(/PRIVATE-/)
      expect(res.text, url).not.toContain(seenByAdmin.photoUrl)
    }
    expect((await alertsFor('adm_001', code)).map((n) => n.title)).toEqual([
      'A student wrote to you',
    ])
  })

  it('lets only the admin answer, and keeps the answer private too', async () => {
    const esc = (await read(admin, code)).escalations.at(-1)
    const url = `/api/issues/${code}/escalations/${esc.id}/ack`
    const note = 'PRIVATE-D I spoke to them, someone comes on Friday.'
    expect((await coord.post(url).send({ note })).status).toBe(403)
    expect((await student.post(url).send({ note })).status).toBe(403)
    expect((await admin.post(url).send({ note })).status).toBe(200)
    expect((await read(student, code)).escalations.at(-1).ackNote).toBe(note)
    expect(JSON.stringify(await read(coord, code))).not.toMatch(/PRIVATE-/)
  })
})

describe('bad work: "not fixed" uses up a chance', () => {
  it('goes to the admin after two bad fixes, and back to the staff', async () => {
    const code = await assignedIssue('Switch board loose near A-101')
    const bad = { to: 'ASSIGNED', note: 'It stopped working again after one hour.' }
    await fix(code)
    expect((await send(student, code, APPLICATION)).status).toBe(409)
    expect((await move(student, code, bad)).body.data).toMatchObject({
      escalationLevel: 1,
      reopenCount: 1,
    })
    await fix(code)
    expect((await move(student, code, bad)).body.data.escalationLevel).toBe(2)
    await fix(code)
    // Third bad fix, well before 48 h: the student may go straight to the admin.
    const res = await send(student, code, APPLICATION)
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ status: 'ASSIGNED', reopenCount: 3 })
    expect(JSON.stringify((await read(coord, code)).events)).not.toMatch(/PRIVATE-/)
  })
})

describe('a coordinator asks the admin', () => {
  it('needs a reason and a decision, and stays between the two of them', async () => {
    const code = await assignedIssue('Main cable damaged in A-101')
    const ask = {
      kind: 'COORDINATOR_REQUEST',
      need: 'MONEY',
      reason: 'PRIVATE-E the cable costs more than my limit.',
    }
    expect((await send(student, code, ask)).status).toBe(409)
    expect((await send(staff, code, ask)).status).toBe(409)
    expect((await send(coord, code, { ...ask, need: 'GOLD' })).status).toBe(422)
    const twice = await Promise.all([send(coord, code, ask), send(coord, code, ask)])
    expect(twice.map((r) => r.status).sort()).toEqual([201, 409])
    expect(JSON.stringify(await read(student, code))).not.toMatch(/PRIVATE-/)

    const desk = (await admin.get('/api/dashboard/coordinator')).body.data.escalated
    expect(desk.map((i) => i.code)).toContain(code)
    const esc = (await read(admin, code)).escalations.at(-1)
    const url = `/api/issues/${code}/escalations/${esc.id}/ack`
    expect((await coord.post(url).send({ note: 'I approve it.' })).status).toBe(403)
    expect((await admin.post(url).send({ note: 'You may buy it.' })).status).toBe(422)
    const ok = await admin.post(url).send({ note: 'You may buy it.', decision: 'APPROVED' })
    expect(ok.status).toBe(200)
    expect((await alertsFor('crd_001', code)).at(-1)).toMatchObject({
      title: 'The admin answered: approved',
      body: `${code}: You may buy it.`,
    })
  })
})

describe('the review of a fix', () => {
  it('is stored, and the coordinator and staff member are told', async () => {
    const code = await assignedIssue('Fan switch broken in A-101')
    await fix(code)
    expect((await move(student, code, { to: 'CLOSED', rating: 9 })).status).toBe(422)
    const res = await move(student, code, { to: 'CLOSED', rating: 4, feedback: 'Quick and clean.' })
    expect(res.body.data).toMatchObject({ status: 'CLOSED', rating: 4 })
    for (const id of ['crd_001', 'stf_001']) {
      expect((await alertsFor(id, code)).at(-1).body).toContain('Rated 4 of 5. Quick and clean.')
    }
  })
})
