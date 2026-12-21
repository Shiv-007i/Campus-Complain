/**
 * Issue lifecycle rules (README §4.2) and who may act (§3.1).
 * Pure functions, no React. The UI, the mock API and (Phase 2) the server
 * all call these, so the rules live in exactly one place.
 *
 * Actor shape: { id, role, identifier }, where `identifier` is the roll number
 * or staff ID (coordinators are matched to categories by staff ID, §3.2).
 * The system actor (auto-close) is { role: SYSTEM_ROLE }.
 */
import {
  ACTION,
  CATEGORIES,
  CONFIRM_WINDOW_MS,
  ERROR_CODE,
  ISSUE_STATUS as S,
  REOPEN,
  ROLE,
  SYSTEM_ROLE,
  isTerminal,
} from '@/domain/constants.js'

/** Error thrown by assertTransition; `code` is one of ERROR_CODE (§12). */
export class DomainError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'DomainError'
    this.code = code
  }
}

// ── Who is this actor to this issue? ────────────────────────────────────────
const toMs = (value) => new Date(value).getTime()

const isReporter = (issue, actor) => actor.role === ROLE.STUDENT && actor.id === issue.reporterId

const isAssignee = (issue, actor) => actor.role === ROLE.STAFF && actor.id === issue.assigneeId

const isSystem = (actor) => actor.role === SYSTEM_ROLE

/** The coordinator who handles this issue's category, or any admin. */
const isCategoryManager = (issue, actor) => {
  if (actor.role === ROLE.ADMIN) return true
  if (actor.role !== ROLE.COORDINATOR) return false
  const category = CATEGORIES.find((c) => c.id === issue.categoryId)
  return category?.coordinatorId === actor.identifier
}

/** Staff, or a coordinator acting for staff in the demo (§3.1, §22 q4). */
const isWorker = (issue, actor) => isAssignee(issue, actor) || isCategoryManager(issue, actor)

// ── Time guards ─────────────────────────────────────────────────────────────
const msSinceResolved = (issue, now) => toMs(now) - toMs(issue.resolvedAt)

/** Confirm and reopen are allowed only before 72 h have passed. */
const withinConfirmWindow = (issue, now) => msSinceResolved(issue, now) < CONFIRM_WINDOW_MS

const canStillReopen = (issue, now) =>
  withinConfirmWindow(issue, now) && issue.reopenCount < REOPEN.MAX_COUNT

/** Auto-close happens once 72 h have passed (§4.2, §4.3). */
const confirmWindowOver = (issue, now) => !withinConfirmWindow(issue, now)

// ── The transition table: the only legal moves (§4.2) ───────────────────────
// Order matters: getAvailableActions lists actions in this order.
const TRANSITIONS = [
  { from: S.REPORTED, to: S.VERIFIED, action: ACTION.VERIFY, who: isCategoryManager },
  { from: S.REPORTED, to: S.REJECTED, action: ACTION.REJECT, who: isCategoryManager },
  { from: S.REPORTED, to: S.WITHDRAWN, action: ACTION.WITHDRAW, who: isReporter },
  { from: S.VERIFIED, to: S.ASSIGNED, action: ACTION.ASSIGN, who: isCategoryManager },
  { from: S.ASSIGNED, to: S.ASSIGNED, action: ACTION.REASSIGN, who: isCategoryManager },
  { from: S.ASSIGNED, to: S.IN_PROGRESS, action: ACTION.START, who: isWorker },
  { from: S.IN_PROGRESS, to: S.RESOLVED, action: ACTION.RESOLVE, who: isWorker },
  {
    from: S.RESOLVED,
    to: S.CLOSED,
    action: ACTION.CONFIRM_FIX,
    who: isReporter,
    guard: withinConfirmWindow,
    refusal: 'The 72 h window to confirm this fix has ended.',
  },
  {
    from: S.RESOLVED,
    to: S.CLOSED,
    action: ACTION.AUTO_CLOSE,
    who: (_issue, actor) => isSystem(actor),
    guard: confirmWindowOver,
    refusal: 'Auto-close happens only 72 h after the issue was resolved.',
  },
  {
    from: S.RESOLVED,
    to: S.ASSIGNED,
    action: ACTION.REOPEN,
    who: isReporter,
    guard: canStillReopen,
    refusal: `An issue can be reopened only within 72 h of being resolved, and at most ${REOPEN.MAX_COUNT} times.`,
  },
]

const passesGuard = (row, issue, now) => !row.guard || row.guard(issue, now)

/**
 * Can `actor` move `issue` to status `to` at time `now`?
 * @returns {{ allowed: true, action: string } | { allowed: false, code: string, message: string }}
 */
export function canTransition(issue, to, actor, now = new Date()) {
  const rows = TRANSITIONS.filter((row) => row.from === issue.status && row.to === to)
  if (rows.length === 0) {
    return {
      allowed: false,
      code: ERROR_CODE.INVALID_TRANSITION,
      message: `An issue cannot move from ${issue.status} to ${to}.`,
    }
  }

  const permitted = rows.filter((row) => row.who(issue, actor))
  if (permitted.length === 0) {
    return {
      allowed: false,
      code: ERROR_CODE.FORBIDDEN,
      message: 'You do not have permission to make this change.',
    }
  }

  const row = permitted.find((candidate) => passesGuard(candidate, issue, now))
  if (!row) {
    return {
      allowed: false,
      code: ERROR_CODE.INVALID_TRANSITION,
      message: permitted[0].refusal,
    }
  }
  return { allowed: true, action: row.action }
}

/** Like canTransition, but throws a DomainError when refused. Returns the action. */
export function assertTransition(issue, to, actor, now = new Date()) {
  const result = canTransition(issue, to, actor, now)
  if (!result.allowed) throw new DomainError(result.code, result.message)
  return result.action
}

// ── Non-transition actions (§3.1) ───────────────────────────────────────────
/** Reporter: own issues. Coordinator: own categories. Staff: assigned. Admin: all. */
const canComment = (issue, actor) =>
  isReporter(issue, actor) || isCategoryManager(issue, actor) || isAssignee(issue, actor)

const canEdit = (issue, actor) => issue.status === S.REPORTED && isReporter(issue, actor)

/** Another student saying "this affects me too", only while the issue is open (§7.5). */
const canMeToo = (issue, actor) =>
  actor.role === ROLE.STUDENT && !isReporter(issue, actor) && !isTerminal(issue.status)

/**
 * Everything `actor` may do to `issue` right now. The Actions panel shows only these.
 * Escalate and Acknowledge escalation join this list in P1-06, through
 * getEscalationEligibility in escalation.js (§4.2 note, §6.4).
 * @returns {string[]} ACTION values
 */
export function getAvailableActions(issue, actor, now = new Date()) {
  const actions = TRANSITIONS.filter(
    (row) =>
      row.from === issue.status &&
      row.action !== ACTION.AUTO_CLOSE && // only the system does this, never a button
      row.who(issue, actor) &&
      passesGuard(row, issue, now),
  ).map((row) => row.action)

  if (canEdit(issue, actor)) actions.push(ACTION.EDIT)
  if (canComment(issue, actor)) actions.push(ACTION.COMMENT)
  if (canMeToo(issue, actor)) actions.push(ACTION.ME_TOO)
  return actions
}
