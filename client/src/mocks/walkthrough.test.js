import axios from 'axios'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  EVENT_TYPE as E,
  ISSUE_STATUS as S,
  PRIORITY as P,
  REJECT_REASON,
} from '@/domain/constants.js'
import { createMockAdapter } from '@/mocks/adapter.js'
import { resetDemoDb } from '@/mocks/db.js'

const NOW = new Date('2026-12-21T12:00:00.000Z')

function makeClient() {
  return axios.create({
    baseURL: 'http://localhost:4000/api',
    adapter: createMockAdapter({ latencyMs: 0, getNow: () => NOW }),
  })
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` })

describe('P1-27 full student ↔ coordinator walkthrough', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetDemoDb(NOW)
  })

  it('walks through Aarav 7 states, report, verify, assign, and student timeline check', async () => {
    const client = makeClient()

    // 1. Log in as primary demo student 2599900000001 (Aarav Mehta).
    const stuAuth = (
      await client.post('/auth/login', {
        identifier: '2599900000001',
        password: 'Student@123',
      })
    ).data.data
    expect(stuAuth.user.name).toBe('Aarav Mehta')

    // 2. See all 7 curated §8.3 issues.
    const mine = (
      await client.get('/issues', {
        params: { scope: 'mine', pageSize: 20 },
        headers: bearer(stuAuth.token),
      })
    ).data.data
    expect(mine).toHaveLength(7)
    expect(mine.some((i) => i.status === S.REPORTED && i.categoryId === 'FURN')).toBe(true)
    expect(mine.some((i) => i.status === S.REPORTED && i.categoryId === 'PLMB')).toBe(true)
    expect(mine.some((i) => i.status === S.ASSIGNED && i.priority === P.HIGH)).toBe(true)
    expect(mine.some((i) => i.status === S.IN_PROGRESS && i.escalationLevel === 1)).toBe(true)
    expect(mine.some((i) => i.status === S.RESOLVED)).toBe(true)
    expect(mine.some((i) => i.status === S.CLOSED)).toBe(true)
    expect(
      mine.some((i) => i.status === S.REJECTED && i.rejectReason === REJECT_REASON.DUPLICATE),
    ).toBe(true)

    // 3. Report a new issue with a photo.
    const fd = new FormData()
    fd.append('categoryId', 'ELEC')
    fd.append('blockId', 'blk_c')
    fd.append('floorId', 'fl_c_2')
    fd.append('roomId', 'rm_c_204')
    fd.append('title', 'Socket panel loose near row 4 in C-204')
    fd.append(
      'description',
      'The wall outlet casing pulls away whenever a laptop charger is unplugged.',
    )
    fd.append('urgency', P.HIGH)
    fd.append('consent', 'true')
    fd.append('photos[]', new File(['img'], 'socket.png', { type: 'image/png' }))

    const created = (await client.post('/issues', fd, { headers: bearer(stuAuth.token) })).data.data
    expect(created.status).toBe(S.REPORTED)
    expect(created.photos).toHaveLength(1)

    // 4. Verify and assign as coordinator CRD-001 (Electrical).
    const crdAuth = (
      await client.post('/auth/login', {
        identifier: 'CRD-001',
        password: 'Coord@123',
      })
    ).data.data
    const verified = (
      await client.post(
        `/issues/${created.code}/transitions`,
        { to: S.VERIFIED, priority: P.HIGH, note: 'Confirmed loose backbox.' },
        { headers: bearer(crdAuth.token) },
      )
    ).data.data
    expect(verified.status).toBe(S.VERIFIED)
    expect(verified.resolutionDeadline).toBeTruthy()

    const assigned = (
      await client.post(
        `/issues/${created.code}/transitions`,
        { to: S.ASSIGNED, assigneeId: 'stf_001' },
        { headers: bearer(crdAuth.token) },
      )
    ).data.data
    expect(assigned.status).toBe(S.ASSIGNED)
    expect(assigned.assignee.name).toBe('Ravi Kumar')

    // 5. Re-read as Aarav and see the full updated timeline.
    const detail = (await client.get(`/issues/${created.code}`, { headers: bearer(stuAuth.token) }))
      .data.data
    expect(detail.status).toBe(S.ASSIGNED)
    expect(detail.events.map((e) => e.type)).toEqual([E.CREATED, E.STATUS_CHANGED, E.ASSIGNED])
  })
})
