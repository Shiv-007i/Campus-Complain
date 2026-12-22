import { Router } from 'express'
import {
  ACTION,
  ERROR_CODE,
  EVENT_TYPE as E,
  NOTIFICATION_TYPE as N,
  PRIORITY_LABEL,
  ROLE,
  isTerminal,
} from '@/domain/constants.js'
import { canAcknowledgeEscalation, getEscalationEligibility } from '@/domain/escalation.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import {
  ackSchema,
  changePrioritySchema,
  commentSchema,
  escalationSchema,
} from '@/domain/schemas.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { conflict, forbidden, notFound, validationError } from '../http/errors.js'
import { parseOrThrow } from '../http/validate.js'
import { categoryCoordinatorId, findIssueOr404, notify, recordEvent } from '../issues/records.js'
import { ISSUE_INCLUDE, presentIssueDetail, toDomainIssue } from '../issues/view.js'

/** Escalations (§6), comments and "Me too" (§7.5) on one issue. Mounted under /issues. */
export const issueActionsRouter = Router()

const loadIssue = async (idOrCode) => {
  const row = await findIssueOr404(prisma, idOrCode, ISSUE_INCLUDE)
  return { row, issue: toDomainIssue(row) }
}

const sendDetail = async (res, id, viewer, status = 200) => {
  const row = await findIssueOr404(prisma, id)
  res.status(status).json({ data: presentIssueDetail(row, viewer) })
}

issueActionsRouter.get('/:idOrCode/escalation-eligibility', async (req, res) => {
  const { issue } = await loadIssue(req.params.idOrCode)
  // The same function the website uses to show or hide the button (§6.4).
  res.json({ data: getEscalationEligibility(issue, req.viewer, new Date()) })
})

issueActionsRouter.post('/:idOrCode/escalations', async (req, res) => {
  const viewer = req.viewer
  const now = new Date()
  const { issue } = await loadIssue(req.params.idOrCode)
  if (!getEscalationEligibility(issue, viewer, now).eligible) {
    throw conflict(ERROR_CODE.NOT_ELIGIBLE, 'This issue is not eligible for escalation right now.')
  }
  const { reason } = parseOrThrow(escalationSchema, req.body)
  const level = issue.escalationLevel + 1

  await prisma.$transaction(async (tx) => {
    // Escalation never changes the status (§6.2). The guard stops a double submit,
    // and an escalation of an issue that was resolved or verified a moment ago.
    const { count } = await tx.issue.updateMany({
      where: { id: issue.id, status: issue.status, escalationLevel: issue.escalationLevel },
      data: { escalationLevel: level, lastEscalatedAt: now },
    })
    if (count === 0) {
      throw conflict(ERROR_CODE.NOT_ELIGIBLE, 'This issue was changed a moment ago. Reload it.')
    }
    await tx.escalation.create({ data: { issueId: issue.id, level, reason, createdAt: now } })
    await recordEvent(tx, issue.id, E.ESCALATED, viewer, { note: reason })
    // Level 1 goes to the category's coordinator, level 2 to the admin (§6.2).
    const recipients =
      level === 1
        ? [await categoryCoordinatorId(tx, issue.categoryId)]
        : (
            await tx.user.findMany({
              where: { role: ROLE.ADMIN, active: true },
              select: { id: true },
            })
          ).map((admin) => admin.id)
    for (const recipient of recipients) {
      await notify(
        tx,
        recipient,
        N.ESCALATED,
        issue.id,
        `Level-${level} escalation`,
        `${issue.code} was escalated by the reporter.`,
      )
    }
  })
  await sendDetail(res, issue.id, viewer, 201)
})

issueActionsRouter.post('/:idOrCode/escalations/:escId/ack', async (req, res) => {
  const viewer = req.viewer
  const { issue } = await loadIssue(req.params.idOrCode)
  const esc = issue.escalations.find((e) => e.id === req.params.escId)
  if (!esc) throw notFound('Escalation record not found.')
  // Permission first (as in the mock), judged as if still pending; then "already done".
  if (!canAcknowledgeEscalation({ ...issue, escalations: [{ ...esc, ackAt: null }] }, viewer)) {
    throw forbidden('You cannot acknowledge this escalation.')
  }
  if (esc.ackAt) {
    throw conflict(ERROR_CODE.INVALID_TRANSITION, 'This escalation is already acknowledged.')
  }
  const { note } = parseOrThrow(ackSchema, req.body)

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.escalation.updateMany({
      where: { id: esc.id, ackAt: null },
      data: { ackById: viewer.id, ackNote: note, ackAt: new Date() },
    })
    if (count === 0) {
      throw conflict(ERROR_CODE.INVALID_TRANSITION, 'This escalation is already acknowledged.')
    }
    await tx.issue.update({ where: { id: issue.id }, data: { updatedAt: new Date() } })
    await recordEvent(tx, issue.id, E.ESCALATION_ACKNOWLEDGED, viewer, { note })
    await notify(
      tx,
      issue.reporterId,
      N.ESCALATED,
      issue.id,
      'Escalation acknowledged',
      `${viewer.name} acknowledged your escalation on ${issue.code}.`,
    )
  })
  await sendDetail(res, issue.id, viewer)
})

/** Changes the final priority; the deadline is recomputed from verifiedAt (§5.1). */
issueActionsRouter.post('/:idOrCode/priority', async (req, res) => {
  const viewer = req.viewer
  const { issue } = await loadIssue(req.params.idOrCode)
  if (!getAvailableActions(issue, viewer, new Date()).includes(ACTION.CHANGE_PRIORITY)) {
    throw forbidden('You cannot change the priority of this issue now.')
  }
  const { priority, note } = parseOrThrow(changePrioritySchema, req.body)
  if (priority === issue.priority) {
    throw validationError({ priority: 'Choose a different priority' })
  }
  const change = `${PRIORITY_LABEL[issue.priority]} to ${PRIORITY_LABEL[priority]}`

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.issue.updateMany({
      where: { id: issue.id, status: issue.status, priority: issue.priority },
      data: { priority, resolutionDeadline: getResolutionDeadline(issue.verifiedAt, priority) },
    })
    if (count === 0) {
      throw conflict(
        ERROR_CODE.INVALID_TRANSITION,
        'This issue was changed by someone else. Reload it and try again.',
      )
    }
    await recordEvent(tx, issue.id, E.PRIORITY_CHANGED, viewer, { note: `${change}. ${note}` })
    for (const userId of [issue.reporterId, issue.assigneeId]) {
      await notify(
        tx,
        userId,
        N.STATUS_CHANGED,
        issue.id,
        'Priority changed',
        `${issue.code} went from ${change}, so its deadline changed.`,
      )
    }
  })
  await sendDetail(res, issue.id, viewer)
})

issueActionsRouter.post('/:idOrCode/comments', async (req, res) => {
  const viewer = req.viewer
  const { issue } = await loadIssue(req.params.idOrCode)
  // Who may comment comes from the §3.1 matrix in the shared rules.
  if (!getAvailableActions(issue, viewer, new Date()).includes(ACTION.COMMENT)) {
    throw forbidden('You cannot comment on this issue.')
  }
  const { body } = parseOrThrow(commentSchema, req.body)

  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.comment.create({
      data: { issueId: issue.id, authorId: viewer.id, body },
      include: { author: { select: { id: true, name: true, role: true } } },
    })
    await tx.issue.update({ where: { id: issue.id }, data: { updatedAt: created.createdAt } })
    await recordEvent(tx, issue.id, E.COMMENTED, viewer, { note: body })
    // The reporter's comment goes to the people handling it; anyone else's to the reporter.
    const targets =
      viewer.id === issue.reporterId
        ? [await categoryCoordinatorId(tx, issue.categoryId), issue.assigneeId]
        : [issue.reporterId]
    for (const target of targets) {
      await notify(
        tx,
        target,
        N.COMMENT,
        issue.id,
        'New comment',
        `${viewer.name} commented on ${issue.code}.`,
      )
    }
    return created
  })
  res.status(201).json({
    data: {
      id: comment.id,
      issueId: comment.issueId,
      author: comment.author,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
    },
  })
})

/** Toggles "Me too": another student saying the issue affects them too (§7.5). */
issueActionsRouter.post('/:idOrCode/me-too', async (req, res) => {
  const viewer = req.viewer
  const { issue } = await loadIssue(req.params.idOrCode)
  if (viewer.role !== ROLE.STUDENT || viewer.id === issue.reporterId) {
    throw forbidden('Only other students can add "Me too".')
  }
  if (isTerminal(issue.status)) {
    throw conflict(ERROR_CODE.INVALID_TRANSITION, 'Closed issues cannot be updated.')
  }
  const key = { issueId_userId: { issueId: issue.id, userId: viewer.id } }
  const existing = await prisma.affectedUser.findUnique({ where: key })
  if (existing) {
    await prisma.affectedUser.deleteMany({ where: { issueId: issue.id, userId: viewer.id } })
  } else {
    // skipDuplicates: a double click still counts once per student.
    await prisma.affectedUser.createMany({
      data: [{ issueId: issue.id, userId: viewer.id }],
      skipDuplicates: true,
    })
  }
  const affectedCount = await prisma.affectedUser.count({ where: { issueId: issue.id } })
  res.json({ data: { affectedCount, viewerAffected: !existing } })
})
