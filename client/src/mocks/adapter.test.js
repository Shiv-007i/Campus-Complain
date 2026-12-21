import axios from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ERROR_CODE,
  HOUR_MS,
  ISSUE_STATUS as S,
  PRIORITY as P,
  STORAGE_KEY,
} from '@/domain/constants.js'
import { createMockAdapter } from '@/mocks/adapter.js'
import { clearDbMemoryCache, resetDemoDb } from '@/mocks/db.js'

const BASE_NOW = new Date('2026-12-21T12:00:00.000Z')
let currentNow = BASE_NOW

function makeClient() {
  return axios.create({
    baseURL: 'http://localhost:4000/api',
    adapter: createMockAdapter({ latencyMs: 0, getNow: () => currentNow }),
  })
}

async function loginAs(client, identifier, password) {
  const res = await client.post('/auth/login', { identifier, password })
  return res.data.data
}

const authHeader = (token) => ({ Authorization: `Bearer ${token}` })

describe('mock API adapter (§11, §12)', () => {
  beforeEach(() => {
    currentNow = BASE_NOW
    window.localStorage.clear()
    resetDemoDb(BASE_NOW)
  })

  it('rejects unauthenticated requests with 401 and returns generic error for bad login', async () => {
    const client = makeClient()
    await expect(client.get('/categories')).rejects.toMatchObject({
      response: { status: 401, data: { error: { code: ERROR_CODE.UNAUTHENTICATED } } },
    })
    await expect(
      client.post('/auth/login', { identifier: '2599900000001', password: 'WrongPassword' }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
        data: { error: { message: 'Roll number or password is incorrect.' } },
      },
    })
  })

  it('supports login, me, logout and strips passwords', async () => {
    const client = makeClient()
    const { token, user } = await loginAs(client, '2599900000001', 'Student@123')
    expect(user.name).toBe('Aarav Mehta')
    expect(user.password).toBeUndefined()

    const me = await client.get('/auth/me', { headers: authHeader(token) })
    expect(me.data.data.identifier).toBe('2599900000001')

    await client.post('/auth/logout', {}, { headers: authHeader(token) })
    await expect(client.get('/auth/me', { headers: authHeader(token) })).rejects.toMatchObject({
      response: { status: 401 },
    })
  })

  it('hides reporter identity from other students on public issues (§3.1)', async () => {
    const client = makeClient()
    const { token: studentToken } = await loginAs(client, '2599900000002', 'Student@123')
    const res = await client.get('/issues', {
      params: { scope: 'public', pageSize: 50 },
      headers: authHeader(studentToken),
    })
    const others = res.data.data.filter((i) => !i.reporter)
    expect(others.length).toBeGreaterThan(0)
    expect(others[0].reporterId).toBeUndefined()
  })

  it('validates create issue payloads with 422 field errors and persists to localStorage', async () => {
    const client = makeClient()
    const { token } = await loginAs(client, '2599900000001', 'Student@123')
    await expect(
      client.post('/issues', { title: 'bad' }, { headers: authHeader(token) }),
    ).rejects.toMatchObject({
      response: {
        status: 422,
        data: { error: { code: ERROR_CODE.VALIDATION_ERROR, fields: expect.any(Object) } },
      },
    })

    const photo = new File(['abc'], 'fan.png', { type: 'image/png' })
    const fd = new FormData()
    fd.append('categoryId', 'ELEC')
    fd.append('blockId', 'blk_c')
    fd.append('floorId', 'fl_c_2')
    fd.append('roomId', 'rm_c_204')
    fd.append('title', 'Wall switch loose in C-204 lab')
    fd.append('description', 'The switch plate beside bench 3 sparks when turned on rapidly.')
    fd.append('urgency', P.HIGH)
    fd.append('consent', 'true')
    fd.append('photos[]', photo)

    const created = await client.post('/issues', fd, { headers: authHeader(token) })
    expect(created.status).toBe(201)
    expect(created.data.data.status).toBe(S.REPORTED)
    const code = created.data.data.code

    // Simulate reload by clearing in-memory cache and verifying localStorage hydration.
    expect(window.localStorage.getItem(STORAGE_KEY.MOCK_DB)).toBeTruthy()
    clearDbMemoryCache()
    const reloaded = await client.get(`/issues/${code}`, { headers: authHeader(token) })
    expect(reloaded.data.data.code).toBe(code)
  })

  it('refuses illegal transitions (409) and enforces role permissions (403)', async () => {
    const client = makeClient()
    const { token: stuToken } = await loginAs(client, '2599900000001', 'Student@123')
    const { token: crdToken } = await loginAs(client, 'CRD-003', 'Coord@123')
    const mine = (
      await client.get('/issues', { params: { scope: 'mine' }, headers: authHeader(stuToken) })
    ).data.data
    const freshReported = mine.find((i) => i.status === S.REPORTED && i.categoryId === 'FURN')

    // Student cannot verify their own issue.
    await expect(
      client.post(
        `/issues/${freshReported.code}/transitions`,
        { to: S.VERIFIED, priority: P.HIGH },
        { headers: authHeader(stuToken) },
      ),
    ).rejects.toMatchObject({ response: { status: 403 } })

    // Illegal jump from REPORTED → RESOLVED.
    await expect(
      client.post(
        `/issues/${freshReported.code}/transitions`,
        { to: S.RESOLVED, note: 'Skipping straight to resolved.' },
        { headers: authHeader(crdToken) },
      ),
    ).rejects.toMatchObject({
      response: { status: 409, data: { error: { code: ERROR_CODE.INVALID_TRANSITION } } },
    })

    // Legal transition REPORTED → VERIFIED → ASSIGNED.
    const verified = await client.post(
      `/issues/${freshReported.code}/transitions`,
      { to: S.VERIFIED, priority: P.HIGH, note: 'Checked room drawer.' },
      { headers: authHeader(crdToken) },
    )
    expect(verified.data.data.status).toBe(S.VERIFIED)
    expect(verified.data.data.priority).toBe(P.HIGH)

    const assigned = await client.post(
      `/issues/${freshReported.code}/transitions`,
      { to: S.ASSIGNED, assigneeId: 'stf_005' },
      { headers: authHeader(crdToken) },
    )
    expect(assigned.data.data.status).toBe(S.ASSIGNED)
  })

  it('supports escalation, acknowledgement, comments, me-too, notifications and dashboards', async () => {
    const client = makeClient()
    const { token: stuToken } = await loginAs(client, '2599900000001', 'Student@123')
    const { token: crdPlmbToken } = await loginAs(client, 'CRD-002', 'Coord@123')

    const dash = (await client.get('/dashboard/student', { headers: authHeader(stuToken) })).data
      .data
    expect(dash.counts.open).toBe(5)
    expect(dash.counts.needsAction).toBe(1)

    const crdDash = (
      await client.get('/dashboard/coordinator', { headers: authHeader(crdPlmbToken) })
    ).data.data
    expect(crdDash.categoryWorkload.length).toBeGreaterThan(0)

    const mine = (
      await client.get('/issues', { params: { scope: 'mine' }, headers: authHeader(stuToken) })
    ).data.data
    const overdueReported = mine.find((i) => i.status === S.REPORTED && i.categoryId === 'PLMB')

    const elig = (
      await client.get(`/issues/${overdueReported.code}/escalation-eligibility`, {
        headers: authHeader(stuToken),
      })
    ).data.data
    expect(elig.eligible).toBe(true)

    const escalated = await client.post(
      `/issues/${overdueReported.code}/escalations`,
      { reason: 'No one has verified this sink leak for over thirty hours now.' },
      { headers: authHeader(stuToken) },
    )
    expect(escalated.status).toBe(201)
    const escId = escalated.data.data.escalations[0].id

    const acked = await client.post(
      `/issues/${overdueReported.code}/escalations/${escId}/ack`,
      { note: 'Escalation acknowledged; plumber dispatched today.' },
      { headers: authHeader(crdPlmbToken) },
    )
    expect(acked.data.data.escalations[0].ackAt).toBeTruthy()

    const comment = await client.post(
      `/issues/${overdueReported.code}/comments`,
      { body: 'Please check the corner valve as well.' },
      { headers: authHeader(stuToken) },
    )
    expect(comment.status).toBe(201)

    const notifRes = await client.get('/notifications', { headers: authHeader(stuToken) })
    expect(notifRes.data.meta.unreadCount).toBeGreaterThanOrEqual(2)
    await client.post('/notifications/read-all', {}, { headers: authHeader(stuToken) })
    const afterRead = await client.get('/notifications', { headers: authHeader(stuToken) })
    expect(afterRead.data.meta.unreadCount).toBe(0)
  })

  it('lazily auto-closes RESOLVED issues older than 72 h (§4.3)', async () => {
    const client = makeClient()
    const { token: stuToken } = await loginAs(client, '2599900000001', 'Student@123')
    const mine = (
      await client.get('/issues', { params: { scope: 'mine' }, headers: authHeader(stuToken) })
    ).data.data
    const resolved = mine.find((i) => i.status === S.RESOLVED)
    expect(resolved).toBeTruthy()

    // Jump 73 hours forward; reading issues should auto-close it.
    currentNow = new Date(BASE_NOW.getTime() + 73 * HOUR_MS)
    const updated = await client.get(`/issues/${resolved.code}`, { headers: authHeader(stuToken) })
    expect(updated.data.data.status).toBe(S.CLOSED)
  })
})

describe('mock API audit fixes', () => {
  beforeEach(() => {
    currentNow = BASE_NOW
    window.localStorage.clear()
    resetDemoDb(BASE_NOW)
  })

  async function aaravIssues(client) {
    const { token, user } = await loginAs(client, '2599900000001', 'Student@123')
    const res = await client.get('/issues', {
      params: { scope: 'mine' },
      headers: authHeader(token),
    })
    return { token, user, mine: res.data.data }
  }

  it('hides the reporter in timeline events and comments from other students (§3.1)', async () => {
    const client = makeClient()
    const { user: aarav, mine } = await aaravIssues(client)
    const closed = mine.find((i) => i.status === S.CLOSED)
    const { token: otherToken } = await loginAs(client, '2599900000002', 'Student@123')
    const detail = (await client.get(`/issues/${closed.code}`, { headers: authHeader(otherToken) }))
      .data.data
    const shown = JSON.stringify({ events: detail.events, comments: detail.comments })
    expect(detail.events.length).toBeGreaterThan(0)
    expect(shown).not.toContain(aarav.id)
    expect(shown).not.toContain(aarav.name)
  })

  it('gives students only their own list or the public feed, whatever scope they send', async () => {
    const client = makeClient()
    const { token } = await loginAs(client, '2599900000002', 'Student@123')
    const res = await client.get('/issues', {
      params: { scope: 'queue', pageSize: 100 },
      headers: authHeader(token),
    })
    const hidden = res.data.data.filter((i) => [S.WITHDRAWN, S.REJECTED].includes(i.status))
    expect(hidden).toHaveLength(0)
  })

  it('refuses a duplicate link to the issue itself or to a closed issue', async () => {
    const client = makeClient()
    const { mine } = await aaravIssues(client)
    const reported = mine.find((i) => i.status === S.REPORTED && i.categoryId === 'FURN')
    const closed = mine.find((i) => i.status === S.CLOSED)
    const { token: crdToken } = await loginAs(client, 'CRD-003', 'Coord@123')
    for (const original of [reported, closed]) {
      await expect(
        client.post(
          `/issues/${reported.code}/transitions`,
          {
            to: S.REJECTED,
            rejectReason: 'DUPLICATE',
            duplicateOfId: original.id,
            note: 'Same problem was already reported.',
          },
          { headers: authHeader(crdToken) },
        ),
      ).rejects.toMatchObject({ response: { status: 422 } })
    }
  })

  it('reports a change that could not be saved instead of losing it silently', async () => {
    const client = makeClient()
    const { token, mine } = await aaravIssues(client)
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    try {
      await expect(
        client.post(
          `/issues/${mine[0].code}/comments`,
          { body: 'Any update on this one?' },
          { headers: authHeader(token) },
        ),
      ).rejects.toMatchObject({
        response: { status: 409, data: { error: { code: ERROR_CODE.LIMIT_REACHED } } },
      })
    } finally {
      spy.mockRestore()
    }
  })
})
