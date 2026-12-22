import {
  DAY_MS,
  DEADLINE_STATE,
  ERROR_CODE,
  ISSUE_STATUS as S,
  ROLE,
  WORK_STATUSES,
  isTerminal,
} from '@/domain/constants.js'
import { getEscalationEligibility, isForAdmin } from '@/domain/escalation.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { decorateIssue, isIssueInCoordinatorScope } from '@/mocks/handlers/helpers.js'
import { fail, ok } from '@/mocks/httpResponse.js'

export function handleStudentDashboard(db, viewer, now = new Date()) {
  if (viewer.role !== ROLE.STUDENT) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only students can view the student dashboard.')
  }

  const mine = db.issues.filter((i) => i.reporterId === viewer.id)
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).getTime()

  const open = mine.filter((i) => !isTerminal(i.status)).length
  const needsAction = mine.filter((i) => i.status === S.RESOLVED).length
  const overdue = mine.filter(
    (i) => !isTerminal(i.status) && getDeadlineInfo(i, now)?.state === DEADLINE_STATE.OVERDUE,
  ).length
  const closedThisMonth = mine.filter(
    (i) => i.status === S.CLOSED && i.closedAt && new Date(i.closedAt).getTime() >= monthStart,
  ).length

  const attention = []
  for (const issue of mine) {
    if (issue.status === S.RESOLVED) {
      attention.push({
        issue: decorateIssue(db, issue, viewer),
        reason: 'Marked resolved — tell us if it is really fixed within 72 h.',
        kind: 'RESOLVED',
      })
      continue
    }
    const deadline = getDeadlineInfo(issue, now)
    const eligible = getEscalationEligibility(issue, viewer, now).eligible
    if (eligible) {
      attention.push({
        issue: decorateIssue(db, issue, viewer),
        reason: 'Late. You can remind the coordinator now.',
        kind: 'ESCALATE',
      })
    } else if (!isTerminal(issue.status) && deadline?.state === DEADLINE_STATE.OVERDUE) {
      attention.push({
        issue: decorateIssue(db, issue, viewer),
        reason: `${deadline.label}.`,
        kind: 'OVERDUE',
      })
    }
  }

  const myIds = new Set(mine.map((i) => i.id))
  const issueCodeById = new Map(mine.map((i) => [i.id, i.code]))
  const recentActivity = db.events
    .filter((e) => myIds.has(e.issueId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
    .map((e) => ({ ...e, issueCode: issueCodeById.get(e.issueId) }))

  // Relevant blocks: student's hostel block (if hosteller) + academic/lab/library blocks.
  const hostelBlockCode = viewer.hostelRoom ? viewer.hostelRoom.split('-')[0] : null
  const relevantBlockCodes = new Set(['A', 'B', 'C', 'LIB'])
  if (hostelBlockCode) relevantBlockCodes.add(hostelBlockCode)

  const blockCodeById = new Map(db.locations.map((b) => [b.id, b.code]))
  const aroundCampus = db.issues
    .filter(
      (i) =>
        i.reporterId !== viewer.id &&
        !isTerminal(i.status) &&
        relevantBlockCodes.has(blockCodeById.get(i.location.blockId)),
    )
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))
    .slice(0, 5)
    .map((i) => decorateIssue(db, i, viewer))

  return ok({
    counts: { open, needsAction, overdue, closedThisMonth },
    attention,
    recentActivity,
    aroundCampus,
  })
}

export function handleCoordinatorDashboard(db, viewer, now = new Date()) {
  if (viewer.role !== ROLE.COORDINATOR && viewer.role !== ROLE.ADMIN) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only coordinators and admins can view this dashboard.')
  }

  const scoped = db.issues.filter((i) => isIssueInCoordinatorScope(i, viewer))
  const awaitingVerification = scoped.filter((i) => i.status === S.REPORTED)
  const verificationOverdue = awaitingVerification.filter(
    (i) => getDeadlineInfo(i, now)?.state === DEADLINE_STATE.OVERDUE,
  ).length
  const overdueIssues = scoped.filter(
    (i) => !isTerminal(i.status) && getDeadlineInfo(i, now)?.state === DEADLINE_STATE.OVERDUE,
  )

  const unackedEscByIssue = new Set(
    db.escalations
      .filter((e) => !e.ackAt && isForAdmin(e) === (viewer.role === ROLE.ADMIN))
      .map((e) => e.issueId),
  )
  const escalated = scoped
    .filter((i) => !isTerminal(i.status) && unackedEscByIssue.has(i.id))
    .sort(
      (a, b) =>
        b.escalationLevel - a.escalationLevel ||
        (b.lastEscalatedAt ?? '').localeCompare(a.lastEscalatedAt ?? ''),
    )
    .map((i) => decorateIssue(db, i, viewer))

  const todayCutoff = now.getTime() - DAY_MS
  const resolvedToday = scoped.filter(
    (i) => i.resolvedAt && new Date(i.resolvedAt).getTime() >= todayCutoff,
  ).length

  const categories = db.categories.filter((c) =>
    viewer.role === ROLE.ADMIN ? true : viewer.categoryIds?.includes(c.id),
  )
  const categoryWorkload = categories.map((cat) => {
    const catIssues = scoped.filter((i) => i.categoryId === cat.id && !isTerminal(i.status))
    const catOverdue = catIssues.filter(
      (i) => getDeadlineInfo(i, now)?.state === DEADLINE_STATE.OVERDUE,
    ).length
    return {
      categoryId: cat.id,
      name: cat.name,
      open: catIssues.length,
      overdue: catOverdue,
    }
  })

  const staffLoad = db.users
    .filter((u) => u.role === ROLE.STAFF)
    .filter((member) =>
      viewer.role === ROLE.ADMIN
        ? true
        : member.categoryIds.some((cid) => viewer.categoryIds?.includes(cid)),
    )
    .map((member) => ({
      id: member.id,
      identifier: member.identifier,
      name: member.name,
      trade: member.trade,
      openAssignments: db.issues.filter(
        (i) => i.assigneeId === member.id && WORK_STATUSES.includes(i.status),
      ).length,
    }))

  return ok({
    counts: {
      awaitingVerification: awaitingVerification.length,
      verificationOverdue,
      overdue: overdueIssues.length,
      escalatedUnacked: escalated.length,
      resolvedToday,
    },
    escalated,
    categoryWorkload,
    staffLoad,
  })
}
