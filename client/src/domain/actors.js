/**
 * Who an actor is in relation to an issue (README §3.1, §3.2).
 * Shared by lifecycle.js and escalation.js so the checks live in one place.
 *
 * Actor shape: { id, role, identifier, categoryIds }. `categoryIds` comes from the
 * database, so an admin can move a category to another coordinator. Actors without
 * it (the mock API) fall back to the default domains in constants.js (§3.2).
 */
import { CATEGORIES, ROLE, SYSTEM_ROLE } from '@/domain/constants.js'

export const isReporter = (issue, actor) =>
  actor.role === ROLE.STUDENT && actor.id === issue.reporterId

export const isAssignee = (issue, actor) =>
  actor.role === ROLE.STAFF && actor.id === issue.assigneeId

export const isSystem = (actor) => actor.role === SYSTEM_ROLE

/** The coordinator whose domain includes this issue's category (§3.2). */
export const isCategoryCoordinator = (issue, actor) => {
  if (actor.role !== ROLE.COORDINATOR) return false
  if (actor.categoryIds) return actor.categoryIds.includes(issue.categoryId)
  const category = CATEGORIES.find((c) => c.id === issue.categoryId)
  return category?.coordinatorId === actor.identifier
}

/** The category's coordinator, or any admin (verify, reject, assign, §3.1). */
export const isCategoryManager = (issue, actor) =>
  actor.role === ROLE.ADMIN || isCategoryCoordinator(issue, actor)

/** Staff, or a coordinator acting for staff in the demo (§3.1, §22 q4). */
export const isWorker = (issue, actor) =>
  isAssignee(issue, actor) || isCategoryManager(issue, actor)

/**
 * Privacy rule (§3.1): students never see another student's name or roll number.
 * Coordinators, admins, the assignee and the reporter themself may.
 */
export function canSeeReporterIdentity(issue, viewer) {
  if (!viewer) return false
  if (viewer.role === ROLE.ADMIN || viewer.role === ROLE.COORDINATOR) return true
  if (isAssignee(issue, viewer)) return true
  return viewer.id === issue.reporterId
}
