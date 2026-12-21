import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { HOUR_MS } from '@/domain/constants.js'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(100, 1)])

let student, coord, otherCoord, staff
beforeAll(async () => {
  await seedDatabase(prisma)
  ;[student, coord, otherCoord, staff] = await Promise.all([
    signIn(DEMO.STUDENT_2),
    signIn(DEMO.COORDINATOR),
    signIn(DEMO.COORDINATOR_5),
    signIn(DEMO.STAFF),
  ])
})
afterAll(() => prisma.$disconnect())

async function newReport(title = 'Tube light dead in A-101 room') {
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
  expect(res.status).toBe(201)
  return res.body.data.code
}

const move = (agent, code, body) => agent.post(`/api/issues/${code}/transitions`).send(body)

describe('transitions (P2-06, §4.2)', () => {
  it('runs the whole happy path with a timeline event for every step', async () => {
    const code = await newReport()

    const verified = await move(coord, code, { to: 'VERIFIED', priority: 'HIGH' })
    expect(verified.status).toBe(200)
    const v = verified.body.data
    expect(v.priority).toBe('HIGH')
    expect(new Date(v.resolutionDeadline) - new Date(v.verifiedAt)).toBe(24 * HOUR_MS)

    expect((await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001' })).status).toBe(200)
    const same = await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001', note: 'again' })
    expect(same.status).toBe(422)
    const moved = await move(coord, code, {
      to: 'ASSIGNED',
      assigneeId: 'stf_002',
      note: 'Ravi is on leave today',
    })
    expect(moved.status).toBe(200)
    expect(moved.body.data.assignee.id).toBe('stf_002')
    await move(coord, code, { to: 'ASSIGNED', assigneeId: 'stf_001', note: 'Ravi is back' })

    // The assigned staff member may start and resolve the work themself (§3.1).
    expect((await move(staff, code, { to: 'IN_PROGRESS' })).status).toBe(200)
    const resolved = await staff
      .post(`/api/issues/${code}/transitions`)
      .field('to', 'RESOLVED')
      .field('note', 'Replaced the starter and the tube.')
      .attach('photo', JPEG, 'after.jpg')
    expect(resolved.status).toBe(200)
    expect(resolved.body.data.photos.some((p) => p.kind === 'RESOLUTION')).toBe(true)

    const reopened = await move(student, code, {
      to: 'ASSIGNED',
      note: 'It flickers again after one evening of use.',
    })
    expect(reopened.status).toBe(200)
    expect(reopened.body.data).toMatchObject({ reopenCount: 1, assignee: { id: 'stf_001' } })

    await move(staff, code, { to: 'IN_PROGRESS' })
    await move(staff, code, { to: 'RESOLVED', note: 'Replaced the choke as well.' })
    const closed = await move(student, code, { to: 'CLOSED' })
    expect(closed.status).toBe(200)
    expect(closed.body.data.status).toBe('CLOSED')
    expect(closed.body.data.events.map((e) => e.type)).toEqual([
      'CREATED',
      'STATUS_CHANGED',
      'ASSIGNED',
      'ASSIGNED',
      'ASSIGNED',
      'STATUS_CHANGED',
      'STATUS_CHANGED',
      'REOPENED',
      'STATUS_CHANGED',
      'STATUS_CHANGED',
      'STATUS_CHANGED',
    ])
    expect(await prisma.notification.count({ where: { userId: 'stu_002', issue: { code } } })).toBe(
      8, // verify, 3 assignments, start, resolve, start, resolve
    )
  })

  it('refuses transitions that are not in the table', async () => {
    const code = await newReport('Switch board sparks in A-101')
    const byStudent = await move(student, code, { to: 'VERIFIED', priority: 'LOW' })
    expect(byStudent.status).toBe(403)
    const skip = await move(coord, code, { to: 'IN_PROGRESS' })
    expect(skip.status).toBe(409)
    expect(skip.body.error.code).toBe('INVALID_TRANSITION')
    const nonsense = await move(coord, code, { to: 'BANANA' })
    expect(nonsense.status).toBe(409)
  })

  it('only the coordinator of the category may verify (§3.2)', async () => {
    const code = await newReport('Fan regulator broken in A-101')
    expect((await move(otherCoord, code, { to: 'VERIFIED', priority: 'LOW' })).status).toBe(403)
  })

  it('validates inputs with the shared schemas', async () => {
    const code = await newReport('Exposed wires near A-101 door')
    const noPriority = await move(coord, code, { to: 'VERIFIED' })
    expect(noPriority.status).toBe(422)
    expect(noPriority.body.error.fields.priority).toBeTruthy()
    const shortNote = await move(coord, code, {
      to: 'REJECTED',
      rejectReason: 'INVALID',
      note: 'no',
    })
    expect(shortNote.status).toBe(422)
  })

  it('rejects as duplicate only against another open issue', async () => {
    const original = await newReport('Corridor light out near A-101')
    const copy = await newReport('Corridor light not working A-101')
    const self = await move(coord, copy, {
      to: 'REJECTED',
      rejectReason: 'DUPLICATE',
      duplicateOfId: copy,
      note: 'Same as the other one.',
    })
    expect(self.status).toBe(422)
    const ok = await move(coord, copy, {
      to: 'REJECTED',
      rejectReason: 'DUPLICATE',
      duplicateOfId: original,
      note: 'Same as the other one.',
    })
    expect(ok.status).toBe(200)
    expect(ok.body.data).toMatchObject({ status: 'REJECTED', duplicateOfCode: original })
  })

  it('lets the reporter withdraw while REPORTED, and nobody else', async () => {
    const code = await newReport('Plug point loose in A-101')
    expect((await move(coord, code, { to: 'WITHDRAWN' })).status).toBe(403)
    const res = await move(student, code, { to: 'WITHDRAWN' })
    expect(res.status).toBe(200)
    expect(res.body.data.status).toBe('WITHDRAWN')
  })

  it('never applies the same change twice when two requests race', async () => {
    const code = await newReport('Light switch cracked in A-101')
    const results = await Promise.all([
      move(coord, code, { to: 'VERIFIED', priority: 'LOW' }),
      move(coord, code, { to: 'VERIFIED', priority: 'HIGH' }),
    ])
    expect(results.map((r) => r.status).sort()).toEqual([200, 409])
    const events = await prisma.issueEvent.count({
      where: { issue: { code }, toStatus: 'VERIFIED' },
    })
    expect(events).toBe(1)
  })
})
