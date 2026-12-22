import {
  DAY_MS,
  EVENT_TYPE as E,
  HOUR_MS,
  ISSUE_STATUS as S,
  PRIORITY as P,
  ROLE,
} from '@/domain/constants.js'

/**
 * Demo issue #4 from README §8.3, built relative to `now` so its states stay true:
 * IN_PROGRESS, MEDIUM, overdue by 1 d, escalated to level 1 18 h ago
 * (so the coordinator's 48 h still run). Static, for /_design/issue only;
 * the real seed data arrives in P1-12. All people are fictional.
 */
export function buildDemoIssue(now) {
  const ago = (ms) => new Date(now.getTime() - ms).toISOString()

  const reporter = {
    id: 'stu_001',
    role: ROLE.STUDENT,
    identifier: '2599900000001',
    name: 'Aarav Mehta',
  }
  const coordinator = {
    id: 'crd_001',
    role: ROLE.COORDINATOR,
    identifier: 'CRD-001',
    name: 'Meera Joshi',
  }
  const staff = {
    id: 'stf_001',
    role: ROLE.STAFF,
    identifier: 'STF-001',
    name: 'Ravi Kumar',
    trade: 'Electrician',
  }

  // MEDIUM gives 3 days from verification; verified 4 days ago means 1 d overdue.
  const verifiedAt = ago(4 * DAY_MS)
  const lastEscalatedAt = ago(18 * HOUR_MS)

  const issue = {
    id: 'iss_0118',
    code: 'CF-2026-0118',
    title: 'Ceiling fan in C-204 grinding and wobbling',
    description:
      'The third ceiling fan from the door in C-204 makes a loud grinding noise and wobbles badly. ' +
      'We moved away from the first two benches during the lab because it looked like it could come loose.',
    categoryId: 'ELEC',
    location: { label: 'C-204 · Data Science Lab', detail: 'Third fan from the door' },
    urgency: P.HIGH,
    priority: P.MEDIUM,
    status: S.IN_PROGRESS,
    reporterId: reporter.id,
    assigneeId: staff.id,
    affectedCount: 4,
    reportedAt: ago(4 * DAY_MS + 4 * HOUR_MS),
    verifiedAt,
    assignedAt: ago(4 * DAY_MS - HOUR_MS),
    startedAt: ago(3 * DAY_MS - 2 * HOUR_MS),
    resolvedAt: null,
    escalationLevel: 1,
    lastEscalatedAt,
    escalations: [
      { id: 'esc_0118_1', kind: 'REMINDER', level: 1, createdAt: lastEscalatedAt, ackAt: null },
    ],
    reopenCount: 0,
  }

  const events = [
    { id: 'ev1', type: E.CREATED, actor: reporter, note: null, createdAt: issue.reportedAt },
    {
      id: 'ev2',
      type: E.STATUS_CHANGED,
      toStatus: S.VERIFIED,
      actor: coordinator,
      note: 'Checked in the lab. Final priority set to Medium.',
      createdAt: verifiedAt,
    },
    {
      id: 'ev3',
      type: E.ASSIGNED,
      actor: coordinator,
      note: 'Assigned to Ravi Kumar (Electrician).',
      createdAt: issue.assignedAt,
    },
    {
      id: 'ev4',
      type: E.STATUS_CHANGED,
      toStatus: S.IN_PROGRESS,
      actor: staff,
      note: 'Fan taken down for inspection. The bearing needs replacing.',
      createdAt: issue.startedAt,
    },
    {
      id: 'ev5',
      type: E.ESCALATED,
      actor: reporter,
      note: 'The fan is still missing and the lab gets very hot during afternoon practicals.',
      createdAt: lastEscalatedAt,
    },
  ]

  const comments = [
    {
      id: 'cm1',
      author: coordinator,
      body: 'A replacement bearing has been ordered from the central store. It should arrive by Thursday.',
      createdAt: ago(30 * HOUR_MS),
    },
  ]

  return { issue, events, comments, reporter, staff }
}
