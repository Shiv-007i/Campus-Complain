import { EVENT_TYPE as E, NOTIFICATION_TYPE as N, ROLE, SYSTEM_ROLE } from '@/domain/constants.js'
import { isCategoryCoordinator } from '@/domain/actors.js'

export const publicUser = (user) => {
  if (!user) return null
  const { password: _password, ...safe } = user
  return safe
}

export const actorSummary = (user) =>
  user === SYSTEM_ROLE ? { role: SYSTEM_ROLE } : { id: user.id, name: user.name, role: user.role }

export function findIssue(db, idOrCode) {
  return db.issues.find((i) => i.id === idOrCode || i.code === idOrCode) ?? null
}

export function canViewIssue(issue, viewer) {
  if (!issue || !viewer) return false
  // Every logged-in user can view public campus issues (§3.1); students see
  // another student's issue with reporter identity stripped.
  return true
}

export function canSeeReporterIdentity(issue, viewer) {
  if (!viewer) return false
  if (viewer.role === ROLE.ADMIN || viewer.role === ROLE.COORDINATOR) return true
  if (viewer.role === ROLE.STAFF && viewer.id === issue.assigneeId) return true
  return viewer.id === issue.reporterId
}

export function decorateIssue(db, issue, viewer) {
  const showReporter = canSeeReporterIdentity(issue, viewer)
  const reporter = showReporter ? db.users.find((u) => u.id === issue.reporterId) : null
  const assignee = issue.assigneeId ? db.users.find((u) => u.id === issue.assigneeId) : null
  const category = db.categories.find((c) => c.id === issue.categoryId)
  const issueAffected = db.affected.filter((a) => a.issueId === issue.id)
  const viewerAffected = viewer ? issueAffected.some((a) => a.userId === viewer.id) : false
  const escalations = db.escalations
    .filter((e) => e.issueId === issue.id)
    .sort((a, b) => a.level - b.level)
  const duplicateOf = issue.duplicateOfId
    ? db.issues.find((i) => i.id === issue.duplicateOfId)
    : null

  const base = {
    ...issue,
    affectedCount: issueAffected.length,
    viewerAffected,
    categoryName: category?.name ?? issue.categoryId,
    assignee: assignee ? { id: assignee.id, name: assignee.name, trade: assignee.trade } : null,
    duplicateOfCode: duplicateOf?.code ?? null,
    escalations,
  }

  if (!showReporter) {
    delete base.reporterId
    base.reporter = null
  } else {
    base.reporter = reporter
      ? {
          id: reporter.id,
          name: reporter.name,
          identifier: reporter.identifier,
          section: reporter.section,
          hostelRoom: reporter.hostelRoom,
        }
      : null
  }

  return base
}

// Stands in for the reporter on timeline events and comments that other students see (§3.1).
const ANONYMOUS_REPORTER = { role: ROLE.STUDENT, name: 'The reporter' }

export function decorateIssueDetail(db, issue, viewer) {
  const decorated = decorateIssue(db, issue, viewer)
  // Hide the reporter wherever they acted, not only in the reporter field.
  const hide = !canSeeReporterIdentity(issue, viewer)
  const mask = (person) => (hide && person?.id === issue.reporterId ? ANONYMOUS_REPORTER : person)
  const events = db.events
    .filter((e) => e.issueId === issue.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((e) => ({ ...e, actor: mask(e.actor) }))
  const comments = db.comments
    .filter((c) => c.issueId === issue.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((c) => ({ ...c, author: mask(c.author) }))
  return { ...decorated, events, comments }
}

export function pushEvent(
  db,
  issueId,
  type,
  actor,
  createdAt,
  { fromStatus = null, toStatus = null, note = null } = {},
) {
  const event = {
    id: `ev_${db.events.length + 1}`,
    issueId,
    type,
    fromStatus,
    toStatus,
    actor: actorSummary(actor),
    note,
    createdAt,
  }
  db.events.push(event)
  return event
}

export function pushNotification(db, userId, type, issueId, title, body, createdAt) {
  if (!userId) return null
  const item = {
    id: `ntf_${db.notifications.length + 1}`,
    userId,
    type,
    issueId,
    title,
    body,
    read: false,
    createdAt,
  }
  db.notifications.push(item)
  return item
}

export function categoryCoordinatorUser(db, categoryId) {
  const cat = db.categories.find((c) => c.id === categoryId)
  if (!cat) return null
  return db.users.find((u) => u.identifier === cat.coordinatorId) ?? null
}

export function isIssueInCoordinatorScope(issue, viewer) {
  return viewer.role === ROLE.ADMIN || isCategoryCoordinator(issue, viewer)
}

export const EVENT_DEFAULTS = { E, N }
