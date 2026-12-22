/**
 * Deadlines and derived deadline states (README §5). Pure functions, no React.
 * States are computed here from the issue's timestamps and priority every time;
 * they are never stored or trusted from the API (§12.2).
 */
import { formatInTimeZone } from 'date-fns-tz'
import {
  DATE_FORMAT,
  DAY_MS,
  DEADLINE_CLOCK,
  DEADLINE_STATE,
  DUE_SOON_FRACTION,
  ESCALATION,
  HOUR_MS,
  ISSUE_STATUS as S,
  MINUTE_MS,
  RESOLUTION_WINDOW_MS,
  TIMEZONE,
  VERIFICATION_WINDOW_MS,
} from '@/domain/constants.js'

const toMs = (value) => new Date(value).getTime()

/** Verification deadline: 24 h after the report (§5.1). */
export const getVerificationDeadline = (reportedAt) =>
  new Date(toMs(reportedAt) + VERIFICATION_WINDOW_MS)

/**
 * Resolution deadline: verifiedAt + the priority's window (§5.1).
 * Always computed from verifiedAt, so a priority change recomputes it.
 */
export const getResolutionDeadline = (verifiedAt, priority) =>
  new Date(toMs(verifiedAt) + RESOLUTION_WINDOW_MS[priority])

/**
 * Short human duration used in labels: "< 1 min", "45 min", "5 h", "1 d", "2 d 4 h".
 * Rounds down, so "Overdue by 2 d 4 h" never overstates.
 */
export function formatDuration(ms) {
  if (ms < MINUTE_MS) return '< 1 min'
  if (ms < HOUR_MS) return `${Math.floor(ms / MINUTE_MS)} min`
  if (ms < DAY_MS) return `${Math.floor(ms / HOUR_MS)} h`
  const days = Math.floor(ms / DAY_MS)
  const hours = Math.floor((ms % DAY_MS) / HOUR_MS)
  return hours > 0 ? `${days} d ${hours} h` : `${days} d`
}

const OPEN_RESOLUTION_STATUSES = [S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS]
const RESOLVED_STATUSES = [S.RESOLVED, S.CLOSED]

/** Which clock applies, its window, and when it ends; null when no clock runs. */
function getClock(issue) {
  if (issue.status === S.REPORTED) {
    return {
      clock: DEADLINE_CLOCK.VERIFICATION,
      windowMs: VERIFICATION_WINDOW_MS,
      deadline: getVerificationDeadline(issue.reportedAt),
    }
  }
  const hasResolutionClock =
    OPEN_RESOLUTION_STATUSES.includes(issue.status) || RESOLVED_STATUSES.includes(issue.status)
  if (!hasResolutionClock || !issue.verifiedAt || !issue.priority) return null
  // A job that came back as "not fixed" must be done within its 48 h chance (§6.1, D-028).
  if (issue.reopenCount > 0 && issue.lastEscalatedAt) {
    return {
      clock: DEADLINE_CLOCK.RESOLUTION,
      windowMs: ESCALATION.CHANCE_MS,
      deadline: new Date(toMs(issue.lastEscalatedAt) + ESCALATION.CHANCE_MS),
    }
  }
  return {
    clock: DEADLINE_CLOCK.RESOLUTION,
    windowMs: RESOLUTION_WINDOW_MS[issue.priority],
    deadline: getResolutionDeadline(issue.verifiedAt, issue.priority),
  }
}

/** State and its §5.2 label for an issue that has been resolved. */
function resolvedState(issue, deadline) {
  const lateMs = toMs(issue.resolvedAt) - deadline.getTime()
  if (lateMs <= 0) return { state: DEADLINE_STATE.MET, label: 'Resolved on time' }
  return { state: DEADLINE_STATE.MISSED, label: `Resolved ${formatDuration(lateMs)} late` }
}

/** State and its §5.2 label for an issue whose clock is still running. */
function openState(deadline, windowMs, now) {
  const remainingMs = deadline.getTime() - toMs(now)
  if (remainingMs < 0) {
    return { state: DEADLINE_STATE.OVERDUE, label: `Overdue by ${formatDuration(-remainingMs)}` }
  }
  // "25 % or less" remains, including exactly at the deadline (§5.2).
  if (remainingMs <= windowMs * DUE_SOON_FRACTION) {
    return { state: DEADLINE_STATE.DUE_SOON, label: `Due in ${formatDuration(remainingMs)}` }
  }
  const dueAt = formatInTimeZone(deadline, TIMEZONE, DATE_FORMAT.SHORT)
  return { state: DEADLINE_STATE.ON_TRACK, label: `Due ${dueAt}` }
}

/**
 * The deadline state of an issue at `now` (§5.2), or null for REJECTED / WITHDRAWN.
 * @returns {null | {
 *   clock: string, clockLabel: string | null, state: string, label: string,
 *   deadline: Date, windowMs: number
 * }}
 */
export function getDeadlineInfo(issue, now = new Date()) {
  const clock = getClock(issue)
  if (!clock) return null

  const result = RESOLVED_STATUSES.includes(issue.status)
    ? resolvedState(issue, clock.deadline)
    : openState(clock.deadline, clock.windowMs, now)

  return {
    ...clock,
    // The verification clock is shown under this heading (§5.2).
    clockLabel: clock.clock === DEADLINE_CLOCK.VERIFICATION ? 'Awaiting verification' : null,
    ...result,
  }
}
