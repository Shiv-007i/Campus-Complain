/**
 * Escalation rules (README §6, D-028). Pure functions, no React.
 * The UI must not compute eligibility anywhere else (§6.4).
 *
 * The coordinator gets two chances. A chance is used up when the student sends a
 * reminder about late work, or says a fix is not good enough; each one gives the
 * coordinator 48 h. After two, the student may also write to the admin.
 * `issue.escalationLevel` counts the used chances (shown as "Severity"), and
 * `issue.lastEscalatedAt` is when the current 48 h started.
 */
import { isCategoryCoordinator, isCategoryManager, isReporter } from '@/domain/actors.js'
import {
  CONFIRM_WINDOW_MS,
  ESCALATION,
  ESCALATION_BLOCK,
  ESCALATION_KIND as K,
  ISSUE_STATUS as S,
  ROLE,
  isTerminal,
} from '@/domain/constants.js'
import { getResolutionDeadline, getVerificationDeadline } from '@/domain/sla.js'

/** Statuses in which work can be late (§6.1). */
const OPEN_STATUSES = [S.REPORTED, S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS]

/** Messages only an admin answers. */
export const isForAdmin = (escalation) =>
  escalation.kind === K.STUDENT_APPLICATION || escalation.kind === K.COORDINATOR_REQUEST

const toMs = (value) => new Date(value).getTime()

const hasPending = (issue, kind) =>
  (issue.escalations ?? []).some((e) => e.kind === kind && !e.ackAt)

/** The verification window for REPORTED, else the resolution deadline (§5.1). Ms or null. */
function deadlineMsOf(issue) {
  const deadline =
    issue.status === S.REPORTED
      ? getVerificationDeadline(issue.reportedAt)
      : issue.verifiedAt && issue.priority
        ? getResolutionDeadline(issue.verifiedAt, issue.priority)
        : null
  const ms = deadline?.getTime()
  return Number.isFinite(ms) ? ms : null
}

/**
 * What the student may do about late or bad work at `now`.
 * - `eligible`: may remind the coordinator.
 * - `canApply`: may write to the admin (both chances used).
 * - `reasons`: every ESCALATION_BLOCK that stops a reminder.
 * - `availableAt` (ISO string): when a reminder becomes possible if nothing changes,
 *   or null when it is possible now or never will be (§6.4). Both waits are strict,
 *   so it becomes possible just after `availableAt`.
 */
export function getEscalationEligibility(issue, viewer, now = new Date()) {
  const nowMs = toMs(now)
  const reasons = []
  const notReporter = !isReporter(issue, viewer)
  const notOpen = !OPEN_STATUSES.includes(issue.status)

  const chanceEndsMs = issue.lastEscalatedAt
    ? toMs(issue.lastEscalatedAt) + ESCALATION.CHANCE_MS
    : null
  // After "not fixed" the 48 h chance is the deadline; the first one was already used.
  const redoing = issue.reopenCount > 0 && chanceEndsMs !== null
  const deadlineMs = notOpen || redoing ? null : deadlineMsOf(issue)
  const beforeDeadline = deadlineMs !== null && nowMs <= deadlineMs
  const inChance = chanceEndsMs !== null && nowMs <= chanceEndsMs

  if (notReporter) reasons.push(ESCALATION_BLOCK.NOT_REPORTER)
  if (notOpen) reasons.push(ESCALATION_BLOCK.STATUS_NOT_OPEN)
  else if (beforeDeadline || (deadlineMs === null && !redoing)) {
    reasons.push(ESCALATION_BLOCK.NO_TRIGGER)
  }
  if (inChance) reasons.push(ESCALATION_BLOCK.CHANCE_RUNNING)
  const eligible = reasons.length === 0

  const badFix = issue.status === S.RESOLVED && nowMs - toMs(issue.resolvedAt) < CONFIRM_WINDOW_MS
  const canApply =
    !notReporter &&
    (issue.escalationLevel ?? 0) >= ESCALATION.CHANCES &&
    !hasPending(issue, K.STUDENT_APPLICATION) &&
    (eligible || badFix)

  // Only waiting can end by itself.
  const waits = [beforeDeadline ? deadlineMs : null, inChance ? chanceEndsMs : null].filter(
    (ms) => ms !== null,
  )
  const canWait = !notReporter && !notOpen && waits.length > 0
  const availableAt = canWait ? new Date(Math.max(...waits)).toISOString() : null

  return { eligible, canApply, reasons, availableAt }
}

/** The coordinator asks for money, permission or another department; one question at a time. */
export const canAskAdmin = (issue, actor) =>
  isCategoryCoordinator(issue, actor) &&
  !isTerminal(issue.status) &&
  !hasPending(issue, K.COORDINATOR_REQUEST)

/** True while an open issue waits for an answer from the admin. */
export const isWaitingForAdmin = (issue) =>
  !isTerminal(issue.status) && (issue.escalations ?? []).some((e) => isForAdmin(e) && !e.ackAt)

/** Reminders are answered by whoever manages the category, the rest only by an admin. */
export const canAnswerEscalation = (escalation, issue, actor) =>
  isForAdmin(escalation) ? actor.role === ROLE.ADMIN : isCategoryManager(issue, actor)

/** The message this person should answer next, admin matters first, then the newest; or null. */
export function nextToAnswer(issue, actor) {
  const waiting = (issue.escalations ?? []).filter(
    (e) => !e.ackAt && canAnswerEscalation(e, issue, actor),
  )
  waiting.sort(
    (a, b) => isForAdmin(b) - isForAdmin(a) || String(b.createdAt).localeCompare(a.createdAt),
  )
  return waiting[0] ?? null
}

/**
 * A message as `viewer` may see it (D-028). What a student writes to the admin is only for
 * the admin and that student; what a coordinator asks is only for the admin and the
 * coordinator. Everyone else learns that it was sent and answered, never the words.
 */
export function visibleEscalation(escalation, issue, viewer) {
  if (!isForAdmin(escalation) || viewer.role === ROLE.ADMIN) return escalation
  const isOwn =
    escalation.kind === K.STUDENT_APPLICATION
      ? isReporter(issue, viewer)
      : isCategoryCoordinator(issue, viewer)
  if (isOwn) return escalation
  const { id, issueId, kind, level, createdAt, ackAt } = escalation
  return { id, issueId, kind, level, createdAt, ackAt }
}
