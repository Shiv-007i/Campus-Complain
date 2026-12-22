import {
  ESCALATION_BLOCK as B,
  ESCALATION_KIND as K,
  HOUR_MS,
  ISSUE_STATUS as S,
  PRIORITY as P,
  ROLE,
} from '@/domain/constants.js'
import {
  canAskAdmin,
  getEscalationEligibility,
  isWaitingForAdmin,
  nextToAnswer,
  visibleEscalation,
} from '@/domain/escalation.js'

// Fixed "now" (README §15.1).
const NOW = new Date('2026-12-21T10:00:00.000Z')
const hoursAgo = (h) => new Date(NOW.getTime() - h * HOUR_MS).toISOString()
const hoursFromNow = (h) => new Date(NOW.getTime() + h * HOUR_MS).toISOString()

const reporter = { id: 'stu_001', role: ROLE.STUDENT, identifier: '2599900000001' }
const otherStudent = { id: 'stu_002', role: ROLE.STUDENT, identifier: '2599900000002' }
const electricalCoordinator = { id: 'crd_001', role: ROLE.COORDINATOR, identifier: 'CRD-001' }
const plumbingCoordinator = { id: 'crd_002', role: ROLE.COORDINATOR, identifier: 'CRD-002' }
const admin = { id: 'adm_001', role: ROLE.ADMIN, identifier: 'ADM-001' }

const base = {
  categoryId: 'ELEC',
  reporterId: reporter.id,
  escalationLevel: 0,
  lastEscalatedAt: null,
  escalations: [],
}
/** REPORTED issue of the given age. */
const reported = (ageHours, extra = {}) => ({
  ...base,
  status: S.REPORTED,
  reportedAt: hoursAgo(ageHours),
  ...extra,
})
/** Verified issue; HIGH = 24 h window, so verified 30 h ago is 6 h overdue. */
const verified = (verifiedHoursAgo, extra = {}) => ({
  ...base,
  status: S.IN_PROGRESS,
  priority: P.HIGH,
  reportedAt: hoursAgo(verifiedHoursAgo + 2),
  verifiedAt: hoursAgo(verifiedHoursAgo),
  ...extra,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('getEscalationEligibility: the two triggers (README §6.1)', () => {
  it('is eligible when a REPORTED issue is past its 24 h verification window', () => {
    expect(getEscalationEligibility(reported(30), reporter)).toMatchObject({
      eligible: true,
      reasons: [],
      availableAt: null,
    })
  })

  it('is eligible when the resolution deadline has passed', () => {
    expect(getEscalationEligibility(verified(30), reporter).eligible).toBe(true)
  })

  it.each([S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS])('works for an overdue %s issue', (status) => {
    expect(getEscalationEligibility(verified(30, { status }), reporter).eligible).toBe(true)
  })

  it('is not eligible on time, and says when it becomes available (verification)', () => {
    expect(getEscalationEligibility(reported(2), reporter)).toMatchObject({
      eligible: false,
      reasons: [B.NO_TRIGGER],
      availableAt: hoursFromNow(22),
    })
  })

  it('is not eligible while due soon, available at the deadline (demo issue #3)', () => {
    // ASSIGNED, HIGH, verified 20 h ago: due in 4 h.
    expect(getEscalationEligibility(verified(20, { status: S.ASSIGNED }), reporter)).toMatchObject({
      eligible: false,
      reasons: [B.NO_TRIGGER],
      availableAt: hoursFromNow(4),
    })
  })

  it('is not eligible exactly at the deadline, only after it', () => {
    expect(getEscalationEligibility(verified(24), reporter).eligible).toBe(false)
  })
})

describe('getEscalationEligibility: 48 h per chance (D-028)', () => {
  it('blocks a second reminder 18 h after the first (demo issue #4)', () => {
    const issue = verified(96, {
      priority: P.MEDIUM,
      escalationLevel: 1,
      lastEscalatedAt: hoursAgo(18),
    })
    expect(getEscalationEligibility(issue, reporter)).toMatchObject({
      eligible: false,
      canApply: false,
      reasons: [B.CHANCE_RUNNING],
      availableAt: hoursFromNow(30),
    })
  })

  it('still blocks at exactly 48 h, and allows it 1 ms later', () => {
    const atLimit = verified(90, { escalationLevel: 1, lastEscalatedAt: hoursAgo(48) })
    expect(getEscalationEligibility(atLimit, reporter).eligible).toBe(false)
    const justAfter = new Date(NOW.getTime() - 48 * HOUR_MS - 1).toISOString()
    const after = verified(90, { escalationLevel: 1, lastEscalatedAt: justAfter })
    expect(getEscalationEligibility(after, reporter).eligible).toBe(true)
  })

  it('gives the later time when both the deadline and the chance are pending', () => {
    const issue = verified(20, { escalationLevel: 1, lastEscalatedAt: hoursAgo(14) })
    expect(getEscalationEligibility(issue, reporter)).toMatchObject({
      eligible: false,
      reasons: [B.NO_TRIGGER, B.CHANCE_RUNNING],
      availableAt: hoursFromNow(34),
    })
  })

  it('counts 48 h from "not fixed", even when the first deadline is days away', () => {
    const redo = { priority: P.LOW, escalationLevel: 1, reopenCount: 1, status: S.ASSIGNED }
    const early = verified(20, { ...redo, lastEscalatedAt: hoursAgo(10) })
    expect(getEscalationEligibility(early, reporter).availableAt).toBe(hoursFromNow(38))
    const late = verified(60, { ...redo, lastEscalatedAt: hoursAgo(49) })
    expect(getEscalationEligibility(late, reporter).eligible).toBe(true)
  })
})

describe('writing to the admin (D-028)', () => {
  const canApply = (issue, viewer = reporter) => getEscalationEligibility(issue, viewer).canApply
  const twice = { escalationLevel: 2, lastEscalatedAt: hoursAgo(49) }

  it('needs both chances used and the second one over', () => {
    expect(canApply(verified(200, { ...twice, escalationLevel: 1 }))).toBe(false)
    expect(canApply(verified(200, { ...twice, lastEscalatedAt: hoursAgo(47) }))).toBe(false)
    expect(canApply(verified(200, twice))).toBe(true)
    expect(canApply(verified(200, twice), otherStudent)).toBe(false)
  })

  it('leaves the student the choice to remind the coordinator again', () => {
    expect(getEscalationEligibility(verified(200, twice), reporter).eligible).toBe(true)
  })

  it('is open at once when another fix is bad, but only while it can be confirmed', () => {
    const fixed = (h) =>
      verified(200, {
        status: S.RESOLVED,
        resolvedAt: hoursAgo(h),
        escalationLevel: 2,
        lastEscalatedAt: hoursAgo(5),
      })
    expect(canApply(fixed(2))).toBe(true)
    expect(canApply(fixed(72))).toBe(false)
  })

  it('waits for the answer before a second application', () => {
    const sent = { kind: K.STUDENT_APPLICATION, createdAt: hoursAgo(50), ackAt: null }
    expect(canApply(verified(200, { ...twice, escalations: [sent] }))).toBe(false)
    expect(
      canApply(verified(200, { ...twice, escalations: [{ ...sent, ackAt: hoursAgo(49) }] })),
    ).toBe(true)
  })
})

describe('who asks, answers and reads (D-028)', () => {
  const message = (kind, extra = {}) => ({
    id: kind,
    kind,
    level: 2,
    reason: 'secret words',
    tried: 'tried',
    ackNote: 'reply',
    createdAt: hoursAgo(1),
    ackAt: null,
    ...extra,
  })
  const withMessages = (...escalations) => verified(30, { escalations })

  it('lets only the category coordinator ask the admin, one question at a time', () => {
    expect(canAskAdmin(verified(5), electricalCoordinator)).toBe(true)
    expect(canAskAdmin(verified(5), plumbingCoordinator)).toBe(false)
    expect(canAskAdmin(verified(5), reporter)).toBe(false)
    expect(canAskAdmin(verified(5, { status: S.CLOSED }), electricalCoordinator)).toBe(false)
    const asked = withMessages(message(K.COORDINATOR_REQUEST))
    expect(canAskAdmin(asked, electricalCoordinator)).toBe(false)
    expect(isWaitingForAdmin(asked)).toBe(true)
  })

  it('sends reminders to the coordinator and the rest to the admin', () => {
    const issue = withMessages(message(K.REMINDER), message(K.STUDENT_APPLICATION))
    expect(nextToAnswer(issue, electricalCoordinator).kind).toBe(K.REMINDER)
    expect(nextToAnswer(issue, admin).kind).toBe(K.STUDENT_APPLICATION)
    expect(nextToAnswer(issue, plumbingCoordinator)).toBeNull()
    expect(nextToAnswer(issue, reporter)).toBeNull()
  })

  it('hides the words of an application from everyone but the admin and its writer', () => {
    const issue = verified(30)
    const read = (kind, viewer) => visibleEscalation(message(kind), issue, viewer).reason
    expect(read(K.STUDENT_APPLICATION, admin)).toBe('secret words')
    expect(read(K.STUDENT_APPLICATION, reporter)).toBe('secret words')
    for (const viewer of [electricalCoordinator, otherStudent]) {
      const seen = visibleEscalation(message(K.STUDENT_APPLICATION), issue, viewer)
      expect(JSON.stringify(seen)).not.toMatch(/secret|tried|reply/)
    }
    expect(read(K.COORDINATOR_REQUEST, electricalCoordinator)).toBe('secret words')
    expect(read(K.COORDINATOR_REQUEST, reporter)).toBeUndefined()
  })
})

describe('getEscalationEligibility: permanent blocks give no availableAt', () => {
  it.each([
    ['another student', otherStudent],
    ['the coordinator', electricalCoordinator],
    ['an admin', admin],
  ])('refuses %s, who is not the reporter', (_label, viewer) => {
    expect(getEscalationEligibility(reported(30), viewer)).toMatchObject({
      eligible: false,
      reasons: [B.NOT_REPORTER],
      availableAt: null,
    })
  })

  it.each([S.RESOLVED, S.CLOSED, S.REJECTED, S.WITHDRAWN])('refuses a %s issue', (status) => {
    const issue = verified(30, { status, resolvedAt: hoursAgo(1) })
    expect(getEscalationEligibility(issue, reporter)).toMatchObject({
      eligible: false,
      reasons: [B.STATUS_NOT_OPEN],
      availableAt: null,
    })
  })

  it('lists every reason that applies', () => {
    // Open, not yet due, at level 2, escalated 1 h ago, viewed by someone else.
    const issue = verified(1, { escalationLevel: 2, lastEscalatedAt: hoursAgo(1) })
    expect(getEscalationEligibility(issue, otherStudent)).toMatchObject({
      eligible: false,
      reasons: [B.NOT_REPORTER, B.NO_TRIGGER, B.CHANCE_RUNNING],
      availableAt: null,
    })
  })
})

describe('getEscalationEligibility: time', () => {
  it('uses the `now` argument when one is given', () => {
    const later = new Date(NOW.getTime() + 30 * HOUR_MS)
    expect(getEscalationEligibility(reported(2), reporter, later).eligible).toBe(true)
  })
})
