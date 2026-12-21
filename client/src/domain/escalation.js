/**
 * Escalation rules (README §6). Pure functions, no React.
 * The UI must not compute eligibility anywhere else (§6.4).
 */
import { isCategoryCoordinator, isReporter } from '@/domain/actors.js'
import { ESCALATION, ESCALATION_BLOCK, ISSUE_STATUS as S, ROLE } from '@/domain/constants.js'
import { getResolutionDeadline, getVerificationDeadline } from '@/domain/sla.js'

/** Statuses a student may escalate from (§6.1 rule 2). */
const ESCALATABLE_STATUSES = [S.REPORTED, S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS]

const toMs = (value) => new Date(value).getTime()

/**
 * The deadline whose passing triggers escalation (§6.1 rule 3):
 * the verification window for REPORTED, else the resolution deadline.
 * Returns ms, or null when there is no usable deadline.
 */
function triggerDeadlineMs(issue) {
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
 * Can `viewer` escalate `issue` at `now`?
 * - `reasons` lists every ESCALATION_BLOCK that applies (empty when eligible).
 * - `availableAt` (ISO string) is when it becomes eligible if nothing else changes,
 *   or null when it is eligible now or can never be escalated (§6.4).
 *   "Past" the deadline and "more than 24 h" are strict, so eligibility starts
 *   just after `availableAt`.
 * @returns {{ eligible: boolean, reasons: string[], availableAt: string | null }}
 */
export function getEscalationEligibility(issue, viewer, now = new Date()) {
  const nowMs = toMs(now)
  const reasons = []

  const notReporter = !isReporter(issue, viewer)
  const notOpen = !ESCALATABLE_STATUSES.includes(issue.status)
  const atMaxLevel = (issue.escalationLevel ?? 0) >= ESCALATION.MAX_LEVEL

  // Trigger: the deadline has passed (§6.1 rule 3a/3b).
  const deadlineMs = notOpen ? null : triggerDeadlineMs(issue)
  const triggerMet = deadlineMs !== null && nowMs > deadlineMs

  // Cooldown: no escalation in the last 24 h (§6.1 rule 5).
  const cooldownEndsMs = issue.lastEscalatedAt
    ? toMs(issue.lastEscalatedAt) + ESCALATION.COOLDOWN_MS
    : null
  const inCooldown = cooldownEndsMs !== null && nowMs <= cooldownEndsMs

  if (notReporter) reasons.push(ESCALATION_BLOCK.NOT_REPORTER)
  if (notOpen) reasons.push(ESCALATION_BLOCK.STATUS_NOT_OPEN)
  // The trigger only matters while the issue is open.
  if (!notOpen && !triggerMet) reasons.push(ESCALATION_BLOCK.NO_TRIGGER)
  if (atMaxLevel) reasons.push(ESCALATION_BLOCK.MAX_LEVEL_REACHED)
  if (inCooldown) reasons.push(ESCALATION_BLOCK.COOLDOWN)

  if (reasons.length === 0) return { eligible: true, reasons, availableAt: null }

  // Only waiting (for the deadline or the cooldown) can end by itself.
  const canBecomeEligible = !notReporter && !notOpen && !atMaxLevel && deadlineMs !== null
  const waitUntil = [triggerMet ? null : deadlineMs, inCooldown ? cooldownEndsMs : null].filter(
    (ms) => ms !== null,
  )
  const availableAt = canBecomeEligible ? new Date(Math.max(...waitUntil)).toISOString() : null

  return { eligible: false, reasons, availableAt }
}

/**
 * The newest escalation not yet acknowledged, or null.
 * Issue detail data carries `escalations[]` (§12.1).
 */
const pendingEscalation = (issue) =>
  (issue.escalations ?? [])
    .filter((escalation) => !escalation.ackAt)
    .reduce((latest, e) => (latest === null || e.level > latest.level ? e : latest), null)

/**
 * Level 1 is acknowledged by the category's coordinator, level 2 by an admin (§3.1, §6.2).
 */
export function canAcknowledgeEscalation(issue, actor) {
  const pending = pendingEscalation(issue)
  if (!pending) return false
  if (pending.level >= ESCALATION.MAX_LEVEL) return actor.role === ROLE.ADMIN
  return isCategoryCoordinator(issue, actor)
}
