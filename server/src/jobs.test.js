import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DAY_MS, HOUR_MS } from '@/domain/constants.js'
import { prisma } from './db.js'
import { sendDeadlineAlerts } from './jobs.js'
import { seedDatabase } from './seed/seedDatabase.js'
import { DEMO, signIn } from './test/helpers.js'

beforeAll(() => seedDatabase(prisma))
afterAll(() => prisma.$disconnect())

const alertsFor = (issueId) =>
  prisma.notification.findMany({ where: { type: 'DEADLINE', issueId }, include: { user: true } })

describe('deadline alerts (P3-02)', () => {
  it('tells the coordinator, assignee and reporter once when a deadline is missed', async () => {
    const issue = await prisma.issue.findFirst({ where: { status: 'IN_PROGRESS' } })
    await prisma.notification.deleteMany({ where: { type: 'DEADLINE' } })
    await prisma.issue.update({
      where: { id: issue.id },
      data: { priority: 'HIGH', verifiedAt: new Date(Date.now() - 2 * DAY_MS) },
    })
    expect(await sendDeadlineAlerts()).toBeGreaterThan(0)
    const alerts = await alertsFor(issue.id)
    expect(alerts.map((a) => a.user.role).sort()).toEqual(['COORDINATOR', 'STAFF', 'STUDENT'])
    expect(alerts.every((a) => a.title === 'Deadline missed')).toBe(true)

    expect(await sendDeadlineAlerts()).toBe(0) // running again repeats nothing
  })

  it('warns only the people doing the work when a deadline is close', async () => {
    const issue = await prisma.issue.findFirst({ where: { status: 'ASSIGNED' } })
    await prisma.notification.deleteMany({ where: { issueId: issue.id, type: 'DEADLINE' } })
    await prisma.issue.update({
      where: { id: issue.id },
      data: { priority: 'HIGH', verifiedAt: new Date(Date.now() - 20 * HOUR_MS) },
    })
    await sendDeadlineAlerts()
    const alerts = await alertsFor(issue.id)
    expect(alerts.map((a) => a.user.role).sort()).toEqual(['COORDINATOR', 'STAFF'])
    expect(alerts[0].title).toBe('Deadline close')
  })
})

describe('assignment notifications', () => {
  it('tells the new assignee, and the previous one on a reassignment', async () => {
    const admin = await signIn(DEMO.ADMIN)
    const issue = await prisma.issue.findFirst({ where: { status: 'ASSIGNED' } })
    const next = await prisma.user.findFirst({
      where: { role: 'STAFF', id: { not: issue.assigneeId } },
    })
    const res = await admin
      .post(`/api/issues/${issue.code}/transitions`)
      .send({ to: 'ASSIGNED', assigneeId: next.id, note: 'Balancing the load' })
    expect(res.status).toBe(200)
    const titleFor = async (userId) =>
      (
        await prisma.notification.findFirst({
          where: { userId, issueId: issue.id, type: 'ASSIGNED' },
          orderBy: { createdAt: 'desc' },
        })
      )?.title
    expect(await titleFor(next.id)).toBe('New work assigned to you')
    expect(await titleFor(issue.assigneeId)).toBe('Work moved to someone else')
  })
})
