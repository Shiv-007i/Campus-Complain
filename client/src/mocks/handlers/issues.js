import {
  ACTION,
  DEADLINE_STATE,
  DUPLICATE_LOOKBACK_MS,
  ERROR_CODE,
  ESCALATION_KIND,
  EVENT_TYPE as E,
  ISSUE_STATUS as S,
  PRIORITY_LABEL,
  MAX_OPEN_REPORTS,
  NOTIFICATION_TYPE as N,
  PRIORITIES,
  REJECT_REASON,
  ROLE,
  isTerminal,
} from '@/domain/constants.js'
import { canAnswerEscalation, getEscalationEligibility } from '@/domain/escalation.js'
import { formatIssueCode } from '@/domain/format.js'
import { canTransition, getAvailableActions } from '@/domain/lifecycle.js'
import {
  ESCALATION_SCHEMAS,
  TRANSITION_SCHEMAS,
  ackSchema,
  changePrioritySchema,
  commentSchema,
  editIssueSchema,
  reportIssueSchema,
  toFieldErrors,
} from '@/domain/schemas.js'
import { getDeadlineInfo, getResolutionDeadline, getVerificationDeadline } from '@/domain/sla.js'
import { saveDb } from '@/mocks/db.js'
import { buildLocationIndex } from '@/mocks/data/locations.js'
import {
  canViewIssue,
  categoryCoordinatorUser,
  decorateIssue,
  decorateIssueDetail,
  findIssue,
  isIssueInCoordinatorScope,
  pushEvent,
  pushNotification,
} from '@/mocks/handlers/helpers.js'
import { created, fail, fileToDataUrl, ok } from '@/mocks/httpResponse.js'

/** What changed, followed by the person's own note if they wrote one. */
const withNote = (change, note) => (note ? `${change} ${note}` : change)

const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((p, idx) => [p, idx + 1]))

function sortIssues(list, sort, now) {
  const copy = [...list]
  if (sort === 'oldest') return copy.sort((a, b) => a.reportedAt.localeCompare(b.reportedAt))
  if (sort === 'deadline') {
    return copy.sort((a, b) => {
      const da = getDeadlineInfo(a, now)?.deadline?.getTime() ?? Number.MAX_SAFE_INTEGER
      const db = getDeadlineInfo(b, now)?.deadline?.getTime() ?? Number.MAX_SAFE_INTEGER
      return da - db
    })
  }
  if (sort === 'priority') {
    return copy.sort((a, b) => {
      const pa = PRIORITY_RANK[a.priority ?? a.urgency] ?? 0
      const pb = PRIORITY_RANK[b.priority ?? b.urgency] ?? 0
      return pb - pa || b.reportedAt.localeCompare(a.reportedAt)
    })
  }
  return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function handleListIssues(db, viewer, params = {}, now = new Date()) {
  let scope = params.scope ?? (viewer.role === ROLE.COORDINATOR ? 'queue' : 'mine')
  // Students have no queue: anything but their own list is the public feed (§3.1).
  if (viewer.role === ROLE.STUDENT && scope !== 'mine') scope = 'public'
  let items = db.issues

  if (scope === 'mine') {
    items = items.filter((i) => i.reporterId === viewer.id)
  } else if (scope === 'queue') {
    if (viewer.role === ROLE.COORDINATOR) {
      items = items.filter((i) => isIssueInCoordinatorScope(i, viewer))
    } else if (viewer.role === ROLE.STAFF) {
      items = items.filter((i) => i.assigneeId === viewer.id)
    }
  } else if (scope === 'trade') {
    items = items.filter(
      (i) =>
        viewer.categoryIds?.includes(i.categoryId) &&
        !i.assigneeId &&
        [S.REPORTED, S.VERIFIED].includes(i.status),
    )
  } else if (scope === 'public') {
    // Public campus feed shows all non-withdrawn/non-rejected issues.
    items = items.filter((i) => i.status !== S.WITHDRAWN && i.status !== S.REJECTED)
  }

  if (params.status) {
    const statuses = String(params.status)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (statuses.length > 0) items = items.filter((i) => statuses.includes(i.status))
  }
  if (params.categoryId) items = items.filter((i) => i.categoryId === params.categoryId)
  if (params.blockId) items = items.filter((i) => i.location.blockId === params.blockId)
  if (params.priority) items = items.filter((i) => i.priority === params.priority)
  if (params.deadline === 'overdue') {
    items = items.filter(
      (i) => !isTerminal(i.status) && getDeadlineInfo(i, now)?.state === DEADLINE_STATE.OVERDUE,
    )
  } else if (params.deadline === 'due_soon') {
    items = items.filter(
      (i) => !isTerminal(i.status) && getDeadlineInfo(i, now)?.state === DEADLINE_STATE.DUE_SOON,
    )
  }
  if (String(params.escalated) === 'true') {
    items = items.filter((i) => (i.escalationLevel ?? 0) > 0 && !isTerminal(i.status))
  }
  if (params.q) {
    const query = String(params.q).trim().toLowerCase()
    items = items.filter(
      (i) =>
        i.code.toLowerCase().includes(query) ||
        i.title.toLowerCase().includes(query) ||
        i.location.label.toLowerCase().includes(query),
    )
  }

  const sorted = sortIssues(items, params.sort ?? 'newest', now)
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20))
  const start = (page - 1) * pageSize
  const paged = sorted.slice(start, start + pageSize).map((i) => decorateIssue(db, i, viewer))

  return ok(paged, { page, pageSize, total: sorted.length })
}

export function handleSimilarIssues(db, viewer, params = {}, now = new Date()) {
  if (viewer.role !== ROLE.STUDENT) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only students can check similar reports.')
  }
  const { categoryId, roomId } = params
  if (!categoryId || !roomId) return ok([])
  const cutoff = now.getTime() - DUPLICATE_LOOKBACK_MS
  const matches = db.issues
    .filter(
      (i) =>
        !isTerminal(i.status) &&
        i.categoryId === categoryId &&
        i.location.roomId === roomId &&
        new Date(i.reportedAt).getTime() >= cutoff,
    )
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))
    .map((i) => decorateIssue(db, i, viewer))
  return ok(matches)
}

export function handleGetIssue(db, viewer, idOrCode) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  if (!canViewIssue(issue, viewer)) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'You do not have permission to view this issue.')
  }
  return ok(decorateIssueDetail(db, issue, viewer))
}

export async function handleCreateIssue(db, viewer, body, now = new Date()) {
  if (viewer.role !== ROLE.STUDENT) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only students can report issues.')
  }

  const openReportedCount = db.issues.filter(
    (i) => i.reporterId === viewer.id && i.status === S.REPORTED,
  ).length
  if (openReportedCount >= MAX_OPEN_REPORTS) {
    return fail(
      409,
      ERROR_CODE.LIMIT_REACHED,
      `You already have ${MAX_OPEN_REPORTS} reports awaiting verification. Wait for one to be reviewed before submitting another.`,
    )
  }

  const parsed = reportIssueSchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const data = parsed.data
  const loc = buildLocationIndex(db.locations).get(data.roomId)
  if (!loc || loc.blockId !== data.blockId || loc.floorId !== data.floorId) {
    return fail(422, ERROR_CODE.VALIDATION_ERROR, 'Please choose a valid campus location.', {
      roomId: 'Selected room does not match the block and floor',
    })
  }

  const nowIso = now.toISOString()
  const seq = db.nextSequence++
  const id = `iss_${String(seq).padStart(4, '0')}`
  const code = formatIssueCode(now.getUTCFullYear(), seq)

  const photos = []
  for (let i = 0; i < data.photos.length; i += 1) {
    const url = await fileToDataUrl(data.photos[i], data.categoryId)
    photos.push({ id: `ph_${seq}_${i + 1}`, url, kind: 'REPORT' })
  }

  const issue = {
    id,
    code,
    title: data.title,
    description: data.description,
    categoryId: data.categoryId,
    location: {
      blockId: loc.blockId,
      floorId: loc.floorId,
      roomId: loc.roomId,
      detail: data.locationDetail ?? '',
      label: loc.label,
    },
    urgency: data.urgency,
    priority: null,
    status: S.REPORTED,
    reporterId: viewer.id,
    assigneeId: null,
    photos,
    affectedCount: 0,
    reportedAt: nowIso,
    verifiedAt: null,
    assignedAt: null,
    startedAt: null,
    resolvedAt: null,
    closedAt: null,
    verificationDeadline: getVerificationDeadline(nowIso).toISOString(),
    resolutionDeadline: null,
    escalationLevel: 0,
    lastEscalatedAt: null,
    reopenCount: 0,
    duplicateOfId: null,
    rejectReason: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  }

  db.issues.push(issue)
  pushEvent(db, id, E.CREATED, viewer, nowIso, { toStatus: S.REPORTED })
  const coord = categoryCoordinatorUser(db, issue.categoryId)
  pushNotification(
    db,
    coord?.id,
    N.STATUS_CHANGED,
    id,
    'New complaint awaiting verification',
    `${code}: ${issue.title}`,
    nowIso,
  )
  saveDb(db)
  return created(decorateIssueDetail(db, issue, viewer))
}

export async function handleEditIssue(db, viewer, idOrCode, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  if (issue.reporterId !== viewer.id) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only the reporter can edit this complaint.')
  }
  if (issue.status !== S.REPORTED) {
    return fail(
      409,
      ERROR_CODE.INVALID_TRANSITION,
      'A complaint can only be edited while it is still Reported.',
    )
  }

  const parsed = editIssueSchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const patch = parsed.data
  if (patch.title !== undefined) issue.title = patch.title
  if (patch.description !== undefined) issue.description = patch.description
  if (patch.locationDetail !== undefined) issue.location.detail = patch.locationDetail
  if (patch.urgency !== undefined) issue.urgency = patch.urgency
  if (patch.photos !== undefined) {
    const photos = []
    for (let i = 0; i < patch.photos.length; i += 1) {
      const url = await fileToDataUrl(patch.photos[i], issue.categoryId)
      photos.push({ id: `ph_${issue.id}_${Date.now()}_${i + 1}`, url, kind: 'REPORT' })
    }
    issue.photos = photos
  }

  const nowIso = now.toISOString()
  issue.updatedAt = nowIso
  pushEvent(db, issue.id, E.EDITED, viewer, nowIso, { note: 'Updated complaint details.' })
  saveDb(db)
  return ok(decorateIssueDetail(db, issue, viewer))
}

export async function handleTransition(db, viewer, idOrCode, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')

  const to = body?.to
  const check = canTransition(issue, to, viewer, now)
  if (!check.allowed) {
    const status = check.code === ERROR_CODE.FORBIDDEN ? 403 : 409
    return fail(status, check.code, check.message)
  }

  const schema = TRANSITION_SCHEMAS[check.action]
  const parsed = schema ? schema.safeParse(body) : { success: true, data: body }
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const input = parsed.data
  const fromStatus = issue.status
  const nowIso = now.toISOString()

  if (to === S.VERIFIED) {
    issue.status = S.VERIFIED
    issue.priority = input.priority
    issue.verifiedAt = nowIso
    issue.resolutionDeadline = getResolutionDeadline(nowIso, input.priority).toISOString()
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: withNote(`Final priority set to ${PRIORITY_LABEL[input.priority]}.`, input.note),
    })
    pushNotification(
      db,
      issue.reporterId,
      N.STATUS_CHANGED,
      issue.id,
      'Complaint verified',
      `${issue.code} was verified with priority ${input.priority}.`,
      nowIso,
    )
  } else if (to === S.REJECTED) {
    let dupId = null
    if (input.rejectReason === REJECT_REASON.DUPLICATE) {
      const target = findIssue(db, input.duplicateOfId)
      // The original must be another issue that is still open (§4.2).
      if (!target || target.id === issue.id || isTerminal(target.status)) {
        return fail(
          422,
          ERROR_CODE.VALIDATION_ERROR,
          'Choose another open issue as the original.',
          {
            duplicateOfId: 'Choose another open issue',
          },
        )
      }
      dupId = target.id
    }
    issue.status = S.REJECTED
    issue.rejectReason = input.rejectReason
    issue.duplicateOfId = dupId
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: input.note,
    })
    pushNotification(
      db,
      issue.reporterId,
      N.STATUS_CHANGED,
      issue.id,
      'Complaint rejected',
      `${issue.code} was rejected: ${input.note}`,
      nowIso,
    )
  } else if (to === S.WITHDRAWN) {
    issue.status = S.WITHDRAWN
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: input.note || 'Withdrawn by the reporter.',
    })
  } else if (to === S.ASSIGNED && fromStatus === S.RESOLVED) {
    // Reopen
    issue.status = S.ASSIGNED
    issue.reopenCount += 1
    issue.escalationLevel += 1
    issue.lastEscalatedAt = nowIso
    issue.resolvedAt = null
    if (input.photo) {
      const url = await fileToDataUrl(input.photo, issue.categoryId)
      issue.photos.push({ id: `ph_${issue.id}_${Date.now()}`, url, kind: 'REPORT' })
    }
    pushEvent(db, issue.id, E.REOPENED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: input.note,
    })
    const coord = categoryCoordinatorUser(db, issue.categoryId)
    pushNotification(
      db,
      coord?.id,
      N.STATUS_CHANGED,
      issue.id,
      'Complaint reopened',
      `${issue.code} was reopened by the reporter.`,
      nowIso,
    )
  } else if (to === S.ASSIGNED) {
    const staff = db.users.find((u) => u.id === input.assigneeId && u.role === ROLE.STAFF)
    if (!staff) {
      return fail(422, ERROR_CODE.VALIDATION_ERROR, 'Staff member not found.', {
        assigneeId: 'Choose a valid staff member',
      })
    }
    if (fromStatus === S.ASSIGNED && issue.assigneeId === staff.id) {
      return fail(422, ERROR_CODE.VALIDATION_ERROR, 'Choose a different staff member.', {
        assigneeId: 'Already assigned to this staff member',
      })
    }
    issue.status = S.ASSIGNED
    issue.assigneeId = staff.id
    issue.assignedAt = nowIso
    pushEvent(db, issue.id, E.ASSIGNED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: withNote(`Assigned to ${staff.name} (${staff.trade}).`, input.note),
    })
    pushNotification(
      db,
      issue.reporterId,
      N.ASSIGNED,
      issue.id,
      'Staff assigned',
      `${issue.code} was assigned to ${staff.name} (${staff.trade}).`,
      nowIso,
    )
  } else if (to === S.IN_PROGRESS) {
    issue.status = S.IN_PROGRESS
    issue.startedAt = nowIso
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: input.note || 'Work started.',
    })
    pushNotification(
      db,
      issue.reporterId,
      N.STATUS_CHANGED,
      issue.id,
      'Work started',
      `${issue.code} is now in progress.`,
      nowIso,
    )
  } else if (to === S.RESOLVED) {
    issue.status = S.RESOLVED
    issue.resolvedAt = nowIso
    if (input.photo) {
      const url = await fileToDataUrl(input.photo, issue.categoryId)
      issue.photos.push({ id: `ph_${issue.id}_res_${Date.now()}`, url, kind: 'RESOLUTION' })
    }
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: input.note,
    })
    pushNotification(
      db,
      issue.reporterId,
      N.RESOLVED,
      issue.id,
      'Please confirm the fix',
      `${issue.code} was marked resolved. Tell us if it is really fixed within 72 h.`,
      nowIso,
    )
  } else if (to === S.CLOSED) {
    issue.status = S.CLOSED
    issue.closedAt = nowIso
    pushEvent(db, issue.id, E.STATUS_CHANGED, viewer, nowIso, {
      fromStatus,
      toStatus: to,
      note: 'Confirmed fixed by the reporter.',
    })
  }

  issue.updatedAt = nowIso
  saveDb(db)
  return ok(decorateIssueDetail(db, issue, viewer))
}

export function handleGetEscalationEligibility(db, viewer, idOrCode, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  return ok(getEscalationEligibility(issue, viewer, now))
}

export function handleEscalate(db, viewer, idOrCode, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  // Messages to the admin need the real server, like the admin's own screens (D-024).
  if (body?.kind && body.kind !== ESCALATION_KIND.REMINDER) {
    return fail(409, ERROR_CODE.NOT_ELIGIBLE, 'Start the real server to write to the admin.')
  }
  const eligibility = getEscalationEligibility(issue, viewer, now)
  if (!eligibility.eligible) {
    return fail(
      409,
      ERROR_CODE.NOT_ELIGIBLE,
      'This issue is not eligible for escalation right now.',
    )
  }
  const parsed = ESCALATION_SCHEMAS[ESCALATION_KIND.REMINDER].safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const nowIso = now.toISOString()
  const nextLevel = (issue.escalationLevel ?? 0) + 1
  issue.escalationLevel = nextLevel
  issue.lastEscalatedAt = nowIso
  issue.updatedAt = nowIso

  const escalation = {
    id: `esc_${db.escalations.length + 1}`,
    issueId: issue.id,
    kind: ESCALATION_KIND.REMINDER,
    level: nextLevel,
    reason: parsed.data.reason,
    createdAt: nowIso,
    ackById: null,
    ackNote: null,
    ackAt: null,
  }
  db.escalations.push(escalation)
  pushEvent(db, issue.id, E.ESCALATED, viewer, nowIso, { note: parsed.data.reason })

  const recipient = categoryCoordinatorUser(db, issue.categoryId)
  pushNotification(
    db,
    recipient?.id,
    N.ESCALATED,
    issue.id,
    `Reminder ${nextLevel} from the student`,
    `${issue.code} is still not solved. You have 48 h before the student may go further.`,
    nowIso,
  )
  saveDb(db)
  return created(decorateIssueDetail(db, issue, viewer))
}

export function handleAckEscalation(db, viewer, idOrCode, escId, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  const esc = db.escalations.find((e) => e.id === escId && e.issueId === issue.id)
  if (!esc) return fail(404, ERROR_CODE.NOT_FOUND, 'Escalation record not found.')

  if (!canAnswerEscalation(esc, issue, viewer)) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'You cannot acknowledge this escalation.')
  }
  const parsed = ackSchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const nowIso = now.toISOString()
  esc.ackById = viewer.id
  esc.ackNote = parsed.data.note
  esc.ackAt = nowIso
  issue.updatedAt = nowIso

  pushEvent(db, issue.id, E.ESCALATION_ACKNOWLEDGED, viewer, nowIso, { note: parsed.data.note })
  pushNotification(
    db,
    issue.reporterId,
    N.ESCALATED,
    issue.id,
    'The coordinator answered',
    `${viewer.name} answered your reminder on ${issue.code}: ${parsed.data.note}`,
    nowIso,
  )
  saveDb(db)
  return ok(decorateIssueDetail(db, issue, viewer))
}

export function handleChangePriority(db, viewer, idOrCode, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  const actions = getAvailableActions(decorateIssue(db, issue, viewer), viewer, now)
  if (!actions.includes(ACTION.CHANGE_PRIORITY)) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'You cannot change the priority of this issue now.')
  }
  const parsed = changePrioritySchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }
  const { priority, note } = parsed.data
  const change = `${PRIORITY_LABEL[issue.priority]} to ${PRIORITY_LABEL[priority]}`
  const nowIso = now.toISOString()
  issue.priority = priority
  issue.resolutionDeadline = getResolutionDeadline(issue.verifiedAt, priority).toISOString()
  issue.updatedAt = nowIso
  pushEvent(db, issue.id, E.PRIORITY_CHANGED, viewer, nowIso, { note: `${change}. ${note}` })
  saveDb(db)
  return ok(decorateIssueDetail(db, issue, viewer))
}

export function handleAddComment(db, viewer, idOrCode, body, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  const withEsc = decorateIssue(db, issue, viewer)
  if (!getAvailableActions(withEsc, viewer, now).includes('COMMENT')) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'You cannot comment on this issue.')
  }
  const parsed = commentSchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const nowIso = now.toISOString()
  const comment = {
    id: `cm_${db.comments.length + 1}`,
    issueId: issue.id,
    author: { id: viewer.id, name: viewer.name, role: viewer.role },
    body: parsed.data.body,
    createdAt: nowIso,
  }
  db.comments.push(comment)
  pushEvent(db, issue.id, E.COMMENTED, viewer, nowIso, { note: parsed.data.body })
  issue.updatedAt = nowIso

  const notifyTarget =
    viewer.id === issue.reporterId
      ? categoryCoordinatorUser(db, issue.categoryId)?.id
      : issue.reporterId
  pushNotification(
    db,
    notifyTarget,
    N.COMMENT,
    issue.id,
    'New comment',
    `${viewer.name} commented on ${issue.code}.`,
    nowIso,
  )
  saveDb(db)
  return created(comment)
}

export function handleToggleMeToo(db, viewer, idOrCode, now = new Date()) {
  const issue = findIssue(db, idOrCode)
  if (!issue) return fail(404, ERROR_CODE.NOT_FOUND, 'Issue not found.')
  if (viewer.role !== ROLE.STUDENT || viewer.id === issue.reporterId) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only other students can add "Me too".')
  }
  if (isTerminal(issue.status)) {
    return fail(409, ERROR_CODE.INVALID_TRANSITION, 'Closed issues cannot be updated.')
  }

  const existingIdx = db.affected.findIndex((a) => a.issueId === issue.id && a.userId === viewer.id)
  if (existingIdx >= 0) {
    db.affected.splice(existingIdx, 1)
  } else {
    db.affected.push({ issueId: issue.id, userId: viewer.id, createdAt: now.toISOString() })
  }
  issue.affectedCount = db.affected.filter((a) => a.issueId === issue.id).length
  saveDb(db)
  return ok({ affectedCount: issue.affectedCount, viewerAffected: existingIdx < 0 })
}
