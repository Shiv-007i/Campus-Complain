import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DAY_MS } from '@/domain/constants.js'
import { prisma } from '../db.js'
import { sendDeadlineAlerts } from '../jobs.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(100, 1)])
const TRADE_ALERT = 'New Electrical issue'
const REASON = 'Still sparking, please look at it again soon.'

let student, coord
beforeAll(async () => {
  await seedDatabase(prisma)
  student = await signIn(DEMO.STUDENT_2)
  coord = await signIn(DEMO.COORDINATOR)
})
afterAll(() => prisma.$disconnect())

async function newReport(categoryId = 'ELEC') {
  // Earlier tests' reports must not use up the limit of five waiting ones (§7.6).
  await prisma.issue.updateMany({
    where: { reporterId: 'stu_002', status: 'REPORTED' },
    data: { status: 'WITHDRAWN' },
  })
  const res = await student
    .post('/api/issues')
    .field('categoryId', categoryId)
    .field('blockId', 'blk_a')
    .field('floorId', 'fl_a_1')
    .field('roomId', 'rm_a_101')
    .field('title', 'Wall socket is sparking')
    .field('description', 'The socket next to the door sparks when a plug goes in.')
    .field('consent', 'true')
    .attach('photos[]', JPEG, 'a.jpg')
  expect(res.status).toBe(201)
  return res.body.data.code
}

const move = async (agent, code, body, status = 200) => {
  const res = await agent.post(`/api/issues/${code}/transitions`).send(body)
  expect(res.status).toBe(status)
}

/** Alerts about one issue as "who: title", sorted; only the unread ones if asked. */
const alerts = async (code, where = {}) =>
  (await prisma.notification.findMany({ where: { issue: { code }, ...where } }))
    .map((n) => `${n.userId}: ${n.title}`)
    .sort()
const staffAlerts = (code, where) => alerts(code, { user: { role: 'STAFF' }, ...where })

describe('who is told what (D-026)', () => {
  it('tells the coordinator and both electricians once about a report', async () => {
    expect(await alerts(await newReport())).toEqual([
      'crd_001: New complaint awaiting verification',
      `stf_001: ${TRADE_ALERT}`,
      `stf_002: ${TRADE_ALERT}`,
    ])
  })

  it('lists unassigned work under scope=trade for that trade only', async () => {
    const code = await newReport()
    const listed = async (agent) =>
      (await agent.get('/api/issues?scope=trade&pageSize=100')).body.data.map((i) => i.code)
    expect(await listed(await signIn(DEMO.STAFF))).toContain(code)
    expect(await listed(await signIn(['STF-003', 'Staff@123']))).not.toContain(code) // a plumber
  })

  it.each([
    [
      'rejected',
      () => coord,
      { to: 'REJECTED', rejectReason: 'INVALID', note: 'Not a real fault' },
    ],
    ['withdrawn', () => student, { to: 'WITHDRAWN' }],
  ])('leaves no unread trade alert when the report is %s', async (_name, agent, body) => {
    const code = await newReport()
    await move(agent(), code, body)
    expect(await staffAlerts(code)).toHaveLength(2)
    expect(await staffAlerts(code, { read: false })).toEqual([])
  })

  it('follows the assignee through assign, reassign and reopen', async () => {
    const code = await newReport()
    await move(coord, code, { to: 'VERIFIED', priority: 'HIGH' })
    expect(await staffAlerts(code, { read: false })).toHaveLength(2) // still up for grabs

    await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001' })
    expect(await staffAlerts(code, { read: false })).toEqual(['stf_001: New work assigned to you'])

    await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_002', note: 'On leave today' })
    expect(await staffAlerts(code, { read: false })).toEqual([
      'stf_001: Work moved to someone else',
      'stf_002: New work assigned to you',
    ])

    await prisma.notification.updateMany({ data: { read: true } })
    await move(coord, code, { to: 'IN_PROGRESS' })
    await move(coord, code, { to: 'RESOLVED', note: 'Replaced the socket.' })
    await move(student, code, { to: 'ASSIGNED', note: REASON })
    expect(await alerts(code, { title: 'The student says it is not fixed' })).toEqual([
      'crd_001: The student says it is not fixed',
      'stf_002: The student says it is not fixed',
    ])
  })

  it('reassigns once when two people do it at the same moment', async () => {
    const code = await newReport()
    await move(coord, code, { to: 'VERIFIED', priority: 'HIGH' })
    await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001' })
    const body = { to: 'ASSIGNED', assigneeId: 'stf_002', note: 'Balancing the load' }
    const results = await Promise.all(
      [body, body].map((b) => coord.post(`/api/issues/${code}/transitions`).send(b)),
    )
    // The second is refused as a clash (409) or, if it read later, as "already assigned" (422).
    expect(results.filter((r) => r.status === 200)).toHaveLength(1)
    expect(await alerts(code, { userId: 'stf_002', type: 'ASSIGNED' })).toHaveLength(1)
  })

  it('escalates to the coordinator only, and warns the trade of no deadline', async () => {
    const code = await newReport()
    await prisma.issue.update({
      where: { code },
      data: { reportedAt: new Date(Date.now() - 2 * DAY_MS) },
    })
    await sendDeadlineAlerts()
    await sendDeadlineAlerts()
    expect(await alerts(code, { type: 'DEADLINE' })).toEqual([
      'crd_001: Deadline missed',
      'stu_002: Deadline missed',
    ])
    const res = await student.post(`/api/issues/${code}/escalations`).send({ reason: REASON })
    expect(res.status).toBe(201)
    expect(await alerts(code, { type: 'ESCALATED' })).toEqual([
      'crd_001: Reminder 1 from the student',
    ])
  })

  it('skips switched-off staff', async () => {
    await prisma.user.update({ where: { id: 'stf_002' }, data: { active: false } })
    expect(await staffAlerts(await newReport())).toEqual([`stf_001: ${TRADE_ALERT}`])
    await prisma.user.update({ where: { id: 'stf_002' }, data: { active: true } })
  })

  it('takes a report in a category that has no staff', async () => {
    await prisma.category.create({
      data: { id: 'LIFT', name: 'Lifts', icon: 'x', users: { connect: { id: 'crd_001' } } },
    })
    expect(await alerts(await newReport('LIFT'))).toEqual([
      'crd_001: New complaint awaiting verification',
    ])
  })
})

describe('GET /notifications', () => {
  it('lists the latest 100 but counts every unread one', async () => {
    await prisma.notification.deleteMany({ where: { userId: 'stu_002' } })
    await prisma.notification.createMany({
      data: Array.from({ length: 130 }, () => ({
        userId: 'stu_002',
        type: 'STATUS_CHANGED',
        title: 'Complaint verified',
        body: 'Counted even when it is not listed.',
      })),
    })
    const { data, meta } = (await student.get('/api/notifications')).body
    expect(data).toHaveLength(100)
    expect(meta.unreadCount).toBe(130)
  })
})
