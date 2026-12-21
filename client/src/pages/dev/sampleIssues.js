import { DAY_MS, HOUR_MS, ISSUE_STATUS as S, PRIORITY as P } from '@/domain/constants.js'

/**
 * Small issues built relative to `now`, one per deadline state, for the
 * DeadlineMeter specimens on /_design (README §5.2). Dev only.
 */
export function deadlineSamples(now) {
  const ago = (ms) => new Date(now.getTime() - ms).toISOString()
  return [
    {
      name: 'On track',
      issue: { status: S.IN_PROGRESS, priority: P.MEDIUM, verifiedAt: ago(2 * HOUR_MS) },
    },
    {
      name: 'Due soon',
      issue: { status: S.ASSIGNED, priority: P.HIGH, verifiedAt: ago(19 * HOUR_MS) },
    },
    {
      name: 'Overdue',
      issue: {
        status: S.IN_PROGRESS,
        priority: P.MEDIUM,
        verifiedAt: ago(4 * DAY_MS + 4 * HOUR_MS),
      },
    },
    {
      name: 'Met',
      issue: {
        status: S.CLOSED,
        priority: P.CRITICAL,
        verifiedAt: ago(30 * HOUR_MS),
        resolvedAt: ago(25 * HOUR_MS),
      },
    },
    {
      name: 'Missed',
      issue: {
        status: S.CLOSED,
        priority: P.HIGH,
        verifiedAt: ago(4 * DAY_MS),
        resolvedAt: ago(2 * DAY_MS),
      },
    },
    {
      name: 'Verification clock',
      issue: { status: S.REPORTED, reportedAt: ago(30 * HOUR_MS) },
    },
  ]
}
