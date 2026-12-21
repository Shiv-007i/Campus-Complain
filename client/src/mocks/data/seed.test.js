import {
  CATEGORIES,
  DEADLINE_CLOCK,
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  REJECT_REASON,
  ROLE,
  STATUSES,
  isTerminal,
} from '@/domain/constants.js'
import { getEscalationEligibility } from '@/domain/escalation.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { createSeedData } from '@/mocks/data/seed.js'

const NOW = new Date('2026-12-21T12:00:00.000Z')

describe('createSeedData', () => {
  it('is deterministic for the same seed and timestamp', () => {
    const first = createSeedData(NOW)
    const second = createSeedData(NOW)
    expect(first).toEqual(second)
  })

  it('creates exact demo user counts and unique identities (§8.1)', () => {
    const { users } = createSeedData(NOW)
    const students = users.filter((u) => u.role === ROLE.STUDENT)
    const coordinators = users.filter((u) => u.role === ROLE.COORDINATOR)
    const staff = users.filter((u) => u.role === ROLE.STAFF)
    const admins = users.filter((u) => u.role === ROLE.ADMIN)

    expect(students).toHaveLength(85)
    expect(coordinators).toHaveLength(5)
    expect(staff).toHaveLength(10)
    expect(admins).toHaveLength(1)

    expect(students.filter((s) => s.section === 'CSE-DS A')).toHaveLength(30)
    expect(students.filter((s) => s.section === 'CSE-DS B')).toHaveLength(30)
    expect(students.filter((s) => s.section === 'CSE A')).toHaveLength(25)

    expect(new Set(users.map((u) => u.identifier)).size).toBe(users.length)
    expect(new Set(users.map((u) => u.email)).size).toBe(users.length)
    expect(new Set(students.map((s) => s.name)).size).toBe(students.length)

    const aarav = students.find((s) => s.identifier === '2599900000001')
    expect(aarav.name).toBe('Aarav Mehta')
    expect(aarav.section).toBe('CSE-DS A')
    expect(aarav.hostelRoom).toBe('H1-214')
  })

  it('satisfies every README §8.2 minimum spread and uniqueness rule', () => {
    const { issues, locations } = createSeedData(NOW)
    expect(issues).toHaveLength(60)

    // No reused titles/descriptions, no placeholder copy.
    expect(new Set(issues.map((i) => i.code)).size).toBe(issues.length)
    expect(new Set(issues.map((i) => i.title)).size).toBe(issues.length)
    expect(new Set(issues.map((i) => i.description)).size).toBe(issues.length)
    for (const issue of issues) {
      expect(issue.title).not.toMatch(/lorem ipsum|john doe|todo/i)
      expect(issue.description).not.toMatch(/lorem ipsum|john doe|todo/i)
    }

    // ≥ 3 of each status.
    for (const status of STATUSES) {
      expect(issues.filter((i) => i.status === status).length).toBeGreaterThanOrEqual(3)
    }

    // Deadline minimums.
    const infos = issues.map((issue) => ({ issue, info: getDeadlineInfo(issue, NOW) }))
    const openOverdue = infos.filter(
      ({ issue, info }) => !isTerminal(issue.status) && info?.state === DEADLINE_STATE.OVERDUE,
    )
    const openDueSoon = infos.filter(
      ({ issue, info }) => !isTerminal(issue.status) && info?.state === DEADLINE_STATE.DUE_SOON,
    )
    const verificationOverdue = infos.filter(
      ({ issue, info }) =>
        issue.status === S.REPORTED &&
        info?.clock === DEADLINE_CLOCK.VERIFICATION &&
        info?.state === DEADLINE_STATE.OVERDUE,
    )
    expect(openOverdue.length).toBeGreaterThanOrEqual(8)
    expect(openDueSoon.length).toBeGreaterThanOrEqual(4)
    expect(verificationOverdue.length).toBeGreaterThanOrEqual(3)

    // Escalation, duplicate, reopen and "Me too" minimums.
    expect(issues.filter((i) => i.escalationLevel === 1).length).toBeGreaterThanOrEqual(3)
    expect(issues.filter((i) => i.escalationLevel === 2).length).toBeGreaterThanOrEqual(1)
    expect(
      issues.filter((i) => i.rejectReason === REJECT_REASON.DUPLICATE && i.duplicateOfId).length,
    ).toBeGreaterThanOrEqual(2)
    expect(issues.filter((i) => i.reopenCount >= 1).length).toBeGreaterThanOrEqual(2)
    expect(issues.filter((i) => i.affectedCount >= 3).length).toBeGreaterThanOrEqual(5)

    // Category and block minimums.
    for (const cat of CATEGORIES) {
      expect(issues.filter((i) => i.categoryId === cat.id).length).toBeGreaterThanOrEqual(4)
    }
    for (const block of locations) {
      expect(issues.filter((i) => i.location.blockId === block.id).length).toBeGreaterThanOrEqual(2)
    }
  })

  it('gives primary student Aarav Mehta the exact 7 curated issues (§8.3)', () => {
    const { issues, users, comments, notifications, affected } = createSeedData(NOW)
    const aarav = users.find((u) => u.identifier === '2599900000001')
    const mine = issues.filter((i) => i.reporterId === aarav.id)
    expect(mine).toHaveLength(7)

    const [
      freshReported,
      overdueReported,
      dueSoonAssigned,
      cooldownInProgress,
      resolved,
      closed,
      dupRejected,
    ] = mine

    expect(freshReported.status).toBe(S.REPORTED)
    expect(getDeadlineInfo(freshReported, NOW).state).toBe(DEADLINE_STATE.ON_TRACK)

    expect(overdueReported.status).toBe(S.REPORTED)
    expect(getEscalationEligibility(overdueReported, aarav, NOW).eligible).toBe(true)

    expect(dueSoonAssigned.status).toBe(S.ASSIGNED)
    expect(getDeadlineInfo(dueSoonAssigned, NOW).state).toBe(DEADLINE_STATE.DUE_SOON)
    expect(getEscalationEligibility(dueSoonAssigned, aarav, NOW).eligible).toBe(false)

    expect(cooldownInProgress.status).toBe(S.IN_PROGRESS)
    expect(cooldownInProgress.escalationLevel).toBe(1)
    expect(getEscalationEligibility(cooldownInProgress, aarav, NOW).eligible).toBe(false)

    expect(resolved.status).toBe(S.RESOLVED)

    expect(closed.status).toBe(S.CLOSED)
    expect(getDeadlineInfo(closed, NOW).state).toBe(DEADLINE_STATE.MET)
    expect(comments.filter((c) => c.issueId === closed.id)).toHaveLength(2)

    expect(dupRejected.status).toBe(S.REJECTED)
    expect(dupRejected.rejectReason).toBe(REJECT_REASON.DUPLICATE)
    expect(dupRejected.duplicateOfId).toBeTruthy()

    expect(notifications.filter((n) => n.userId === aarav.id && !n.read)).toHaveLength(2)
    expect(affected.filter((a) => a.userId === aarav.id)).toHaveLength(1)
  })
})
