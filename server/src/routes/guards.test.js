import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { CONFIRM_WINDOW_MS, HOUR_MS } from '@/domain/constants.js'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, app, signIn } from '../test/helpers.js'

beforeAll(() => seedDatabase(prisma))
afterAll(() => prisma.$disconnect())

// Every §12.1 endpoint except login needs a session.
const PROTECTED = [
  ['get', '/api/auth/me'],
  ['post', '/api/auth/logout'],
  ['get', '/api/categories'],
  ['get', '/api/locations'],
  ['get', '/api/issues'],
  ['get', '/api/issues/similar'],
  ['get', '/api/issues/CF-2026-0105'],
  ['post', '/api/issues'],
  ['patch', '/api/issues/CF-2026-0105'],
  ['post', '/api/issues/CF-2026-0105/transitions'],
  ['get', '/api/issues/CF-2026-0105/escalation-eligibility'],
  ['post', '/api/issues/CF-2026-0105/escalations'],
  ['post', '/api/issues/CF-2026-0105/escalations/x/ack'],
  ['post', '/api/issues/CF-2026-0105/comments'],
  ['post', '/api/issues/CF-2026-0105/me-too'],
  ['get', '/api/notifications'],
  ['post', '/api/notifications/x/read'],
  ['post', '/api/notifications/read-all'],
  ['get', '/api/dashboard/student'],
  ['get', '/api/dashboard/coordinator'],
  ['get', '/api/users/staff'],
  ['post', '/api/auth/password'],
  ['post', '/api/issues/CF-2026-0105/priority'],
  ['get', '/api/admin/users'],
  ['get', '/api/analytics'],
  ['get', '/api/analytics/issues.csv'],
]

describe('every endpoint needs a session (P2-09)', () => {
  it.each(PROTECTED)('%s %s → 401 UNAUTHENTICATED', async (method, url) => {
    const res = await request(app)[method](url)
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })
})

describe('auto-close (§4.3)', () => {
  it('closes a RESOLVED issue 72 h after resolution, with a system event', async () => {
    const issue = await prisma.issue.findFirst({ where: { status: 'RESOLVED' } })
    await prisma.issue.update({
      where: { id: issue.id },
      data: { resolvedAt: new Date(Date.now() - CONFIRM_WINDOW_MS - HOUR_MS) },
    })
    const agent = await signIn(DEMO.ADMIN)
    const res = await agent.get(`/api/issues/${issue.code}`)
    expect(res.body.data.status).toBe('CLOSED')
    expect(res.body.data.events.at(-1)).toMatchObject({
      type: 'AUTO_CLOSED',
      actor: { role: 'SYSTEM' },
    })
  })

  it('leaves a recently resolved issue alone', async () => {
    const issue = await prisma.issue.findFirst({ where: { status: 'RESOLVED' } })
    await prisma.issue.update({
      where: { id: issue.id },
      data: { resolvedAt: new Date(Date.now() - HOUR_MS) },
    })
    const res = await (await signIn(DEMO.ADMIN)).get(`/api/issues/${issue.code}`)
    expect(res.body.data.status).toBe('RESOLVED')
  })
})
