import { ROLE } from '@/domain/constants.js'
import { notFound } from '../http/errors.js'
import { ISSUE_DETAIL_INCLUDE } from './view.js'

/*
 * Small helpers every issue change uses. Each takes `tx` (a transaction or the
 * client), so an issue update, its timeline event and its notification are
 * saved together or not at all.
 */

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

/** Loads an issue for its page by internal id or human code (URLs use the code, §13). */
export async function findIssueOr404(tx, idOrCode, include = ISSUE_DETAIL_INCLUDE) {
  const row = await tx.issue.findFirst({
    where: { OR: [{ id: idOrCode }, { code: idOrCode }] },
    include,
  })
  if (!row) throw notFound('Issue not found.')
  return row
}
