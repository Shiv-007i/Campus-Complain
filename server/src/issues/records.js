import { ROLE } from '@/domain/constants.js'
import { notFound } from '../http/errors.js'
import { ISSUE_DETAIL_INCLUDE } from './view.js'

/*
 * Small helpers every issue change uses. Each takes `tx` (a transaction or the
 * client), so an issue update, its timeline event and its notification are
 * saved together or not at all.
 */

const ISSUE_COUNTER = 'issue'

/** The next issue number. Two transactions asking at once conflict, and inTransaction retries. */
export async function nextIssueSeq(tx) {
  const { value } = await tx.counter.upsert({
    where: { id: ISSUE_COUNTER },
    create: { id: ISSUE_COUNTER, value: 1 },
    update: { value: { increment: 1 } },
  })
  return value
}

/** New reports continue numbering after `value` (used by the seed). */
export function setIssueSeq(tx, value) {
  return tx.counter.upsert({
    where: { id: ISSUE_COUNTER },
    create: { id: ISSUE_COUNTER, value },
    update: { value },
  })
}

/** Adds a timeline entry (§4.2: every change creates an IssueEvent). */
export function recordEvent(tx, issueId, type, actor, { fromStatus, toStatus, note } = {}) {
  return tx.issueEvent.create({
    data: {
      issueId,
      type,
      actorId: actor?.id ?? null, // null = SYSTEM
      fromStatus: fromStatus ?? null,
      toStatus: toStatus ?? null,
      note: note ?? null,
    },
  })
}

/** Sends one in-app notification; quietly does nothing when there is nobody to tell. */
export function notify(tx, userId, type, issueId, title, body) {
  if (!userId) return null
  return tx.notification.create({ data: { userId, type, issueId, title, body } })
}

/** The coordinator who handles a category (§3.2). */
export async function categoryCoordinatorId(tx, categoryId) {
  const coordinator = await tx.user.findFirst({
    where: { role: ROLE.COORDINATOR, categories: { some: { id: categoryId } } },
    select: { id: true },
  })
  return coordinator?.id ?? null
}

/** The active maintenance staff whose trade covers a category, e.g. the electricians for Electrical. */
export async function categoryStaffIds(tx, categoryId) {
  const staff = await tx.user.findMany({
    where: { role: ROLE.STAFF, active: true, categories: { some: { id: categoryId } } },
    select: { id: true },
  })
  return staff.map((member) => member.id)
}

/**
 * Marks what staff were told about an issue as read, once it is out of date: the report
 * was rejected or withdrawn, or the work now belongs to one person.
 */
export function clearStaffAlerts(tx, issueId) {
  return tx.notification.updateMany({
    where: { issueId, read: false, user: { role: ROLE.STAFF } },
    data: { read: true },
  })
}

/** Loads an issue for its page by internal id or human code (URLs use the code, §13). */
export async function findIssueOr404(tx, idOrCode, include = ISSUE_DETAIL_INCLUDE) {
  const row = await tx.issue.findFirst({
    where: { OR: [{ id: idOrCode }, { code: idOrCode }] },
    include,
  })
  if (!row) throw notFound('Issue not found.')
  return row
}
