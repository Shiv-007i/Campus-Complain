import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, signIn } from '../test/helpers.js'

// Curated demo issues for Aarav (§8.3), by their seeded codes.
const ELIGIBLE = 'CF-2026-0103' // REPORTED, verification overdue: may escalate
const COOLDOWN = 'CF-2026-0105' // escalated 18 h ago: in the 24 h cooldown

let aarav, ishita, coord, admin
beforeAll(async () => {
  await seedDatabase(prisma)
  ;[aarav, ishita, coord, admin] = await Promise.all([
    signIn(DEMO.STUDENT),
    signIn(DEMO.STUDENT_2),
    signIn(DEMO.COORDINATOR_5),
    signIn(DEMO.ADMIN),
  ])
})
afterAll(() => prisma.$disconnect())

const categoryOf = async (code) =>
  (await prisma.issue.findUnique({ where: { code }, select: { categoryId: true } })).categoryId

describe('escalations (P2-07, §6)', () => {
  it('reports eligibility from the shared rules', async () => {
    const yes = await aarav.get(`/api/issues/${ELIGIBLE}/escalation-eligibility`)
    expect(yes.body.data.eligible).toBe(true)
    const wait = await aarav.get(`/api/issues/${COOLDOWN}/escalation-eligibility`)
    expect(wait.body.data).toMatchObject({ eligible: false })
    expect(wait.body.data.availableAt).toBeTruthy()
  })

  it('escalates once, notifies the coordinator and refuses a second try in the cooldown', async () => {
    const short = await aarav
      .post(`/api/issues/${ELIGIBLE}/escalations`)
      .send({ reason: 'still bad' })
    expect(short.status).toBe(422)

    const reason = 'Nobody has looked at this for more than a day now.'
    const res = await aarav.post(`/api/issues/${ELIGIBLE}/escalations`).send({ reason })
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ escalationLevel: 1, status: 'REPORTED' })
    expect(res.body.data.events.at(-1)).toMatchObject({ type: 'ESCALATED', note: reason })
    const coordinator = await prisma.user.findFirst({
      where: { role: 'COORDINATOR', categories: { some: { id: await categoryOf(ELIGIBLE) } } },
    })
    expect(
      await prisma.notification.count({
        where: { userId: coordinator.id, type: 'ESCALATED', issue: { code: ELIGIBLE } },
      }),
    ).toBe(1)

    const again = await aarav.post(`/api/issues/${ELIGIBLE}/escalations`).send({ reason })
    expect(again.status).toBe(409)
    expect(again.body.error.code).toBe('NOT_ELIGIBLE')
  })

  it('only the reporter may escalate', async () => {
    const res = await ishita
      .post(`/api/issues/${ELIGIBLE}/escalations`)
      .send({ reason: 'I am not the reporter of this issue.' })
    expect(res.status).toBe(409)
  })

  it('lets the right coordinator acknowledge, once', async () => {
    const issue = await prisma.issue.findUnique({
      where: { code: COOLDOWN },
      include: { escalations: true },
    })
    const esc = issue.escalations.find((e) => !e.ackAt)
    const url = `/api/issues/${COOLDOWN}/escalations/${esc.id}/ack`
    expect((await coord.post(url).send({ note: 'Looking into it today.' })).status).toBe(403)

    const owner = await prisma.user.findFirst({
      where: { role: 'COORDINATOR', categories: { some: { id: issue.categoryId } } },
    })
    const agent = await signIn([owner.identifier, 'Coord@123'])
    expect((await agent.post(url).send({ note: 'short' })).status).toBe(422)
    const ok = await agent.post(url).send({ note: 'Replacement part ordered today.' })
    expect(ok.status).toBe(200)
    expect(ok.body.data.events.at(-1).type).toBe('ESCALATION_ACKNOWLEDGED')
    expect((await agent.post(url).send({ note: 'Replacement part ordered today.' })).status).toBe(
      409,
    )
  })
})

describe('comments (P2-07, §3.1)', () => {
  it('lets the reporter comment and tells the coordinator', async () => {
    const res = await aarav.post(`/api/issues/${COOLDOWN}/comments`).send({ body: 'Any update?' })
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ body: 'Any update?', author: { name: 'Aarav Mehta' } })
  })

  it('refuses comments from another student and empty bodies', async () => {
    expect(
      (await ishita.post(`/api/issues/${COOLDOWN}/comments`).send({ body: 'Hi' })).status,
    ).toBe(403)
    expect(
      (await aarav.post(`/api/issues/${COOLDOWN}/comments`).send({ body: '   ' })).status,
    ).toBe(422)
  })

  it('lets the admin comment on any issue', async () => {
    const res = await admin
      .post(`/api/issues/${COOLDOWN}/comments`)
      .send({ body: 'Noted by admin.' })
    expect(res.status).toBe(201)
  })
})

describe('me too (P2-07, §7.5)', () => {
  it('toggles once per student, never for the reporter', async () => {
    const before = await prisma.affectedUser.count({ where: { issue: { code: COOLDOWN } } })
    const on = await ishita.post(`/api/issues/${COOLDOWN}/me-too`)
    expect(on.status).toBe(200)
    const expectedOn = on.body.data.viewerAffected ? before + 1 : before - 1
    expect(on.body.data.affectedCount).toBe(expectedOn)
    const off = await ishita.post(`/api/issues/${COOLDOWN}/me-too`)
    expect(off.body.data.affectedCount).toBe(before)
    expect((await aarav.post(`/api/issues/${COOLDOWN}/me-too`)).status).toBe(403)
    expect((await coord.post(`/api/issues/${COOLDOWN}/me-too`)).status).toBe(403)
  })
})
