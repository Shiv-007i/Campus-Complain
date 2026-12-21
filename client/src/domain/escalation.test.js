import {
  ESCALATION_BLOCK as B,
  HOUR_MS,
  ISSUE_STATUS as S,
  PRIORITY as P,
  ROLE,
} from '@/domain/constants.js'
import { canAcknowledgeEscalation, getEscalationEligibility } from '@/domain/escalation.js'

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
    expect(getEscalationEligibility(reported(30), reporter)).toEqual({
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
    expect(getEscalationEligibility(reported(2), reporter)).toEqual({
      eligible: false,
      reasons: [B.NO_TRIGGER],
      availableAt: hoursFromNow(22),
    })
  })

  it('is not eligible while due soon, available at the deadline (demo issue #3)', () => {
    // ASSIGNED, HIGH, verified 20 h ago: due in 4 h.
    expect(getEscalationEligibility(verified(20, { status: S.ASSIGNED }), reporter)).toEqual({
      eligible: false,
      reasons: [B.NO_TRIGGER],
      availableAt: hoursFromNow(4),
    })
  })

  it('is not eligible exactly at the deadline, only after it', () => {
    expect(getEscalationEligibility(verified(24), reporter).eligible).toBe(false)
  })
})

describe('getEscalationEligibility: the 24 h cooldown (README §6.1)', () => {
  it('blocks a second escalation 18 h after the first (demo issue #4)', () => {
    // MEDIUM, overdue by 1 d, escalated to level 1 18 h ago.
    const issue = verified(96, {
      priority: P.MEDIUM,
      escalationLevel: 1,
      lastEscalatedAt: hoursAgo(18),
    })
    expect(getEscalationEligibility(issue, reporter)).toEqual({
      eligible: false,
      reasons: [B.COOLDOWN],
      availableAt: hoursFromNow(6),
    })
  })

  it('still blocks at exactly 24 h, and allows it 1 ms later', () => {
    const atLimit = verified(30, { escalationLevel: 1, lastEscalatedAt: hoursAgo(24) })
    expect(getEscalationEligibility(atLimit, reporter).eligible).toBe(false)

    const justAfter = new Date(NOW.getTime() - 24 * HOUR_MS - 1).toISOString()
    const after = verified(30, { escalationLevel: 1, lastEscalatedAt: justAfter })
    expect(getEscalationEligibility(after, reporter).eligible).toBe(true)
  })

  it('gives the later time when both the deadline and the cooldown are pending', () => {
    // Due in 4 h, but the cooldown runs 10 more hours.
    const issue = verified(20, { escalationLevel: 1, lastEscalatedAt: hoursAgo(14) })
    expect(getEscalationEligibility(issue, reporter)).toEqual({
      eligible: false,
      reasons: [B.NO_TRIGGER, B.COOLDOWN],
      availableAt: hoursFromNow(10),
    })
  })
})

describe('getEscalationEligibility: permanent blocks give no availableAt', () => {
  it('stops at level 2', () => {
    const issue = verified(30, { escalationLevel: 2, lastEscalatedAt: hoursAgo(48) })
    expect(getEscalationEligibility(issue, reporter)).toEqual({
      eligible: false,
      reasons: [B.MAX_LEVEL_REACHED],
      availableAt: null,
    })
  })

  it.each([
    ['another student', otherStudent],
    ['the coordinator', electricalCoordinator],
    ['an admin', admin],
  ])('refuses %s, who is not the reporter', (_label, viewer) => {
    expect(getEscalationEligibility(reported(30), viewer)).toEqual({
      eligible: false,
      reasons: [B.NOT_REPORTER],
      availableAt: null,
    })
  })

  it.each([S.RESOLVED, S.CLOSED, S.REJECTED, S.WITHDRAWN])('refuses a %s issue', (status) => {
    const issue = verified(30, { status, resolvedAt: hoursAgo(1) })
    expect(getEscalationEligibility(issue, reporter)).toEqual({
      eligible: false,
      reasons: [B.STATUS_NOT_OPEN],
      availableAt: null,
    })
  })

  it('lists every reason that applies', () => {
    // Open, not yet due, at level 2, escalated 1 h ago, viewed by someone else.
    const issue = verified(1, { escalationLevel: 2, lastEscalatedAt: hoursAgo(1) })
    expect(getEscalationEligibility(issue, otherStudent)).toEqual({
      eligible: false,
      reasons: [B.NOT_REPORTER, B.NO_TRIGGER, B.MAX_LEVEL_REACHED, B.COOLDOWN],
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

describe('canAcknowledgeEscalation (README §3.1, §6.3)', () => {
  const escalated = (level, ackAt = null) =>
    verified(30, {
      escalationLevel: level,
      lastEscalatedAt: hoursAgo(1),
      escalations: [{ id: 'esc_1', level, reason: 'Still broken.', createdAt: hoursAgo(1), ackAt }],
    })

  it('lets the category coordinator acknowledge a level-1 escalation', () => {
    expect(canAcknowledgeEscalation(escalated(1), electricalCoordinator)).toBe(true)
  })

  it('refuses a level-1 acknowledgement from another coordinator', () => {
    expect(canAcknowledgeEscalation(escalated(1), plumbingCoordinator)).toBe(false)
  })

  it('lets only the admin acknowledge a level-2 escalation', () => {
    expect(canAcknowledgeEscalation(escalated(2), admin)).toBe(true)
    expect(canAcknowledgeEscalation(escalated(2), electricalCoordinator)).toBe(false)
  })

  it('has nothing to acknowledge once acknowledged, or with no escalation', () => {
    expect(canAcknowledgeEscalation(escalated(1, hoursAgo(0.5)), electricalCoordinator)).toBe(false)
    expect(canAcknowledgeEscalation(verified(30), electricalCoordinator)).toBe(false)
  })
})
