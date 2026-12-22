import {
  ACTION,
  CONFIRM_WINDOW_MS,
  ERROR_CODE,
  HOUR_MS,
  ISSUE_STATUS as S,
  ROLE,
  SYSTEM_ROLE,
} from '@/domain/constants.js'
import {
  DomainError,
  assertTransition,
  canTransition,
  getAvailableActions,
} from '@/domain/lifecycle.js'

// Fixed "now" so time rules (72 h window) are deterministic (README §15.1).
const NOW = new Date('2026-12-21T10:00:00.000Z')
const hoursAgo = (h) => new Date(NOW.getTime() - h * HOUR_MS).toISOString()

const reporter = { id: 'stu_001', role: ROLE.STUDENT, identifier: '2599900000001' }
const otherStudent = { id: 'stu_002', role: ROLE.STUDENT, identifier: '2599900000002' }
const electricalCoordinator = { id: 'crd_001', role: ROLE.COORDINATOR, identifier: 'CRD-001' }
const plumbingCoordinator = { id: 'crd_002', role: ROLE.COORDINATOR, identifier: 'CRD-002' }
const assignedStaff = { id: 'stf_001', role: ROLE.STAFF, identifier: 'STF-001' }
const otherStaff = { id: 'stf_002', role: ROLE.STAFF, identifier: 'STF-002' }
const admin = { id: 'adm_001', role: ROLE.ADMIN, identifier: 'ADM-001' }
const system = { role: SYSTEM_ROLE }

/** An Electrical issue reported by `reporter`; override fields per test. */
const makeIssue = (overrides = {}) => ({
  id: 'iss_001',
  code: 'CF-2026-0001',
  categoryId: 'ELEC',
  status: S.REPORTED,
  reporterId: reporter.id,
  assigneeId: null,
  resolvedAt: null,
  reopenCount: 0,
  ...overrides,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('canTransition: every allowed row in README §4.2', () => {
  const allowed = [
    ['REPORTED → VERIFIED by the category coordinator', {}, S.VERIFIED, electricalCoordinator],
    ['REPORTED → VERIFIED by an admin', {}, S.VERIFIED, admin],
    ['REPORTED → REJECTED by the category coordinator', {}, S.REJECTED, electricalCoordinator],
    ['REPORTED → WITHDRAWN by the reporter', {}, S.WITHDRAWN, reporter],
    [
      'VERIFIED → ASSIGNED by the category coordinator',
      { status: S.VERIFIED },
      S.ASSIGNED,
      electricalCoordinator,
    ],
    [
      'ASSIGNED → ASSIGNED (reassign) by the category coordinator',
      { status: S.ASSIGNED, assigneeId: assignedStaff.id },
      S.ASSIGNED,
      electricalCoordinator,
    ],
    [
      'ASSIGNED → IN_PROGRESS by the assigned staff member',
      { status: S.ASSIGNED, assigneeId: assignedStaff.id },
      S.IN_PROGRESS,
      assignedStaff,
    ],
    [
      'ASSIGNED → IN_PROGRESS by the coordinator acting for staff',
      { status: S.ASSIGNED, assigneeId: assignedStaff.id },
      S.IN_PROGRESS,
      electricalCoordinator,
    ],
    [
      'IN_PROGRESS → RESOLVED by the assigned staff member',
      { status: S.IN_PROGRESS, assigneeId: assignedStaff.id },
      S.RESOLVED,
      assignedStaff,
    ],
    [
      'RESOLVED → CLOSED when the reporter confirms the fix',
      { status: S.RESOLVED, resolvedAt: hoursAgo(10) },
      S.CLOSED,
      reporter,
    ],
    [
      'RESOLVED → CLOSED by the system after 72 h',
      { status: S.RESOLVED, resolvedAt: hoursAgo(72) },
      S.CLOSED,
      system,
    ],
    [
      'RESOLVED → ASSIGNED when the reporter reopens within 72 h',
      { status: S.RESOLVED, resolvedAt: hoursAgo(10), assigneeId: assignedStaff.id },
      S.ASSIGNED,
      reporter,
    ],
  ]

  it.each(allowed)('allows %s', (_label, overrides, to, actor) => {
    expect(canTransition(makeIssue(overrides), to, actor)).toMatchObject({ allowed: true })
  })
})

describe('canTransition: refusals', () => {
  it.each([
    ['REPORTED → CLOSED', {}, S.CLOSED],
    ['VERIFIED → IN_PROGRESS (skips ASSIGNED)', { status: S.VERIFIED }, S.IN_PROGRESS],
    ['CLOSED → REPORTED (terminal)', { status: S.CLOSED }, S.REPORTED],
    ['REJECTED → VERIFIED (terminal)', { status: S.REJECTED }, S.VERIFIED],
    ['WITHDRAWN → REPORTED (terminal)', { status: S.WITHDRAWN }, S.REPORTED],
  ])('refuses %s as INVALID_TRANSITION', (_label, overrides, to) => {
    expect(canTransition(makeIssue(overrides), to, admin)).toMatchObject({
      allowed: false,
      code: ERROR_CODE.INVALID_TRANSITION,
    })
  })

  it.each([
    ['a student verifying', {}, S.VERIFIED, otherStudent],
    ['the reporter verifying their own issue', {}, S.VERIFIED, reporter],
    ['a coordinator outside the category', {}, S.VERIFIED, plumbingCoordinator],
    ['another student withdrawing', {}, S.WITHDRAWN, otherStudent],
    [
      'staff who are not assigned starting work',
      { status: S.ASSIGNED, assigneeId: assignedStaff.id },
      S.IN_PROGRESS,
      otherStaff,
    ],
    [
      'another student confirming the fix',
      { status: S.RESOLVED, resolvedAt: hoursAgo(10) },
      S.CLOSED,
      otherStudent,
    ],
  ])('refuses %s as FORBIDDEN', (_label, overrides, to, actor) => {
    expect(canTransition(makeIssue(overrides), to, actor)).toMatchObject({
      allowed: false,
      code: ERROR_CODE.FORBIDDEN,
    })
  })
})

describe('canTransition: the 72 h window and the reopen cap', () => {
  it('refuses a reopen at exactly 72 h after resolvedAt', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(72) })
    expect(canTransition(issue, S.ASSIGNED, reporter)).toMatchObject({
      allowed: false,
      code: ERROR_CODE.INVALID_TRANSITION,
    })
  })

  it('allows a reopen 1 ms before the window ends', () => {
    const resolvedAt = new Date(NOW.getTime() - CONFIRM_WINDOW_MS + 1).toISOString()
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt })
    expect(canTransition(issue, S.ASSIGNED, reporter)).toMatchObject({ allowed: true })
  })

  it('lets the student say "not fixed" as often as the fix is bad (D-028)', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(1), reopenCount: 3 })
    expect(canTransition(issue, S.ASSIGNED, reporter)).toMatchObject({ allowed: true })
  })

  it('refuses auto-close before 72 h have passed', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(71) })
    expect(canTransition(issue, S.CLOSED, system)).toMatchObject({ allowed: false })
  })

  it('uses the `now` argument when one is given', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(10) })
    const later = new Date(NOW.getTime() + 100 * HOUR_MS)
    expect(canTransition(issue, S.ASSIGNED, reporter, later)).toMatchObject({ allowed: false })
  })
})

describe('assertTransition', () => {
  it('returns the matching action when allowed', () => {
    expect(assertTransition(makeIssue(), S.VERIFIED, electricalCoordinator)).toBe(ACTION.VERIFY)
  })

  it('throws a DomainError with the refusal code', () => {
    expect(() => assertTransition(makeIssue(), S.CLOSED, admin)).toThrow(DomainError)
    try {
      assertTransition(makeIssue(), S.CLOSED, admin)
    } catch (error) {
      expect(error.code).toBe(ERROR_CODE.INVALID_TRANSITION)
    }
  })
})

describe('getAvailableActions (README §3.1, §13.1)', () => {
  it('gives the reporter Withdraw, Edit and Comment while REPORTED', () => {
    expect(getAvailableActions(makeIssue(), reporter)).toEqual([
      ACTION.WITHDRAW,
      ACTION.EDIT,
      ACTION.COMMENT,
    ])
  })

  it('gives the category coordinator Verify, Reject and Comment while REPORTED', () => {
    expect(getAvailableActions(makeIssue(), electricalCoordinator)).toEqual([
      ACTION.VERIFY,
      ACTION.REJECT,
      ACTION.ASK_ADMIN,
      ACTION.COMMENT,
    ])
  })

  it('gives another coordinator nothing', () => {
    expect(getAvailableActions(makeIssue(), plumbingCoordinator)).toEqual([])
  })

  it('gives another student only Me too on an open issue', () => {
    expect(getAvailableActions(makeIssue(), otherStudent)).toEqual([ACTION.ME_TOO])
  })

  it('gives another student nothing on a closed issue', () => {
    expect(getAvailableActions(makeIssue({ status: S.CLOSED }), otherStudent)).toEqual([])
  })

  it('gives the assigned staff member Start and Comment while ASSIGNED', () => {
    const issue = makeIssue({ status: S.ASSIGNED, assigneeId: assignedStaff.id })
    expect(getAvailableActions(issue, assignedStaff)).toEqual([ACTION.START, ACTION.COMMENT])
  })

  it('gives the reporter Yes it is fixed, Not fixed and Comment while RESOLVED', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(10) })
    expect(getAvailableActions(issue, reporter)).toEqual([
      ACTION.CONFIRM_FIX,
      ACTION.REOPEN,
      ACTION.COMMENT,
    ])
  })

  it('adds writing to the admin once both chances are used (D-028)', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(10), escalationLevel: 2 })
    expect(getAvailableActions(issue, reporter)).toEqual([
      ACTION.CONFIRM_FIX,
      ACTION.REOPEN,
      ACTION.APPLY_TO_ADMIN,
      ACTION.COMMENT,
    ])
  })

  it('adds Escalate for the reporter once verification is overdue (README §6)', () => {
    const issue = makeIssue({ reportedAt: hoursAgo(30) })
    expect(getAvailableActions(issue, reporter)).toEqual([
      ACTION.WITHDRAW,
      ACTION.EDIT,
      ACTION.ESCALATE,
      ACTION.COMMENT,
    ])
  })

  it('does not offer Escalate before the verification window ends', () => {
    const issue = makeIssue({ reportedAt: hoursAgo(2) })
    expect(getAvailableActions(issue, reporter)).not.toContain(ACTION.ESCALATE)
  })

  it('adds Acknowledge for the category coordinator on a pending level-1 escalation', () => {
    const issue = makeIssue({
      status: S.ASSIGNED,
      assigneeId: assignedStaff.id,
      escalationLevel: 1,
      escalations: [{ id: 'esc_1', level: 1, createdAt: hoursAgo(1), ackAt: null }],
    })
    expect(getAvailableActions(issue, electricalCoordinator)).toEqual([
      ACTION.REASSIGN,
      ACTION.START,
      ACTION.CHANGE_PRIORITY,
      ACTION.ACKNOWLEDGE_ESCALATION,
      ACTION.ASK_ADMIN,
      ACTION.COMMENT,
    ])
  })

  it('never offers the system-only auto-close', () => {
    const issue = makeIssue({ status: S.RESOLVED, resolvedAt: hoursAgo(80) })
    expect(getAvailableActions(issue, admin)).not.toContain(ACTION.AUTO_CLOSE)
  })
})
