import { Router } from 'express'
import {
  ACTION,
  ADMIN_DECISION_LABEL,
  ADMIN_NEED_LABEL,
  ERROR_CODE,
  ESCALATION_KIND as K,
  EVENT_TYPE as E,
  ISSUE_STATUS as S,
  NOTIFICATION_TYPE as N,
  PRIORITY_LABEL,
  ROLE,
  isTerminal,
} from '@/domain/constants.js'
import { canAnswerEscalation, canAskAdmin, getEscalationEligibility } from '@/domain/escalation.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import {
  ESCALATION_SCHEMAS,
  ackSchema,
  adminDecisionSchema,
  changePrioritySchema,
  commentSchema,
} from '@/domain/schemas.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { conflict, forbidden, notFound, validationError } from '../http/errors.js'
import { parseOrThrow } from '../http/validate.js'
import { categoryCoordinatorId, findIssueOr404, notify, recordEvent } from '../issues/records.js'
import { acceptPhotos, deletePhotoFiles, readBody, savePhotos } from '../issues/photos.js'
import { applyTransition } from '../issues/transitions.js'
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

/** Who hears about a new escalation: the coordinator for reminders, the admins for the rest. */
async function recipientsOf(tx, issue, kind) {
  if (kind === K.REMINDER) return [await categoryCoordinatorId(tx, issue.categoryId)]
  const admins = await tx.user.findMany({
    where: { role: ROLE.ADMIN, active: true },
    select: { id: true },
  })
  return admins.map((admin) => admin.id)
}

/** The alert each kind sends, and the timeline entry everyone may read (never the private words). */
const describeEscalation = (issue, level, input) => ({
  [K.REMINDER]: {
    title: `Reminder ${level} from the student`,
    body: `${issue.code} is still not solved. You have 48 h before the student may go further.`,
    event: E.ESCALATED,
    note: input.reason,
  },
  [K.STUDENT_APPLICATION]: {
    title: 'A student wrote to you',
    body: `${issue.code}: the coordinator's chances are used up. Read the application.`,
    event: E.ADMIN_ASKED,
    note: 'The student wrote an application.',
  },
  [K.COORDINATOR_REQUEST]: {
    title: 'A coordinator needs your help',
    body: `${issue.code}: ${ADMIN_NEED_LABEL[input.need]}.`,
    event: E.ADMIN_ASKED,
    note: `The coordinator asked for help: ${ADMIN_NEED_LABEL[input.need]?.toLowerCase()}.`,
  },
})

/** Whether `viewer` may send this kind now; the shared rules decide. */
function maySend(kind, issue, viewer, now) {
  if (kind === K.COORDINATOR_REQUEST) return canAskAdmin(issue, viewer)
  const { eligible, canApply } = getEscalationEligibility(issue, viewer, now)
  return kind === K.STUDENT_APPLICATION ? canApply : eligible
}

/** A reminder, a written application or a coordinator's request, by `kind` (§6, D-028). */
issueActionsRouter.post('/:idOrCode/escalations', acceptPhotos, async (req, res) => {
  const viewer = req.viewer
  const now = new Date()
  const { issue } = await loadIssue(req.params.idOrCode)
  const { kind = K.REMINDER, ...body } = readBody(req)
  if (!Object.hasOwn(ESCALATION_SCHEMAS, kind)) {
    throw validationError({ kind: 'Choose a reminder, an application or a request' })
  }
  if (!maySend(kind, issue, viewer, now)) {
    throw conflict(ERROR_CODE.NOT_ELIGIBLE, 'This is not possible for this issue right now.')
  }
  const { photo, ...input } = parseOrThrow(ESCALATION_SCHEMAS[kind], body)
  const level = issue.escalationLevel + (kind === K.REMINDER ? 1 : 0)
  const { title, body: alert, event, note } = describeEscalation(issue, level, input)[kind]
  const [photoUrl = null] = photo ? await savePhotos([photo]) : []

  await prisma
    .$transaction(async (tx) => {
      if (kind === K.STUDENT_APPLICATION && issue.status === S.RESOLVED) {
        // The fix was bad again: the job goes back to the staff while the admin reads.
        await applyTransition(tx, {
          issue,
          to: S.ASSIGNED,
          action: ACTION.REOPEN,
          input: { note: 'Not fixed. The student has written to the admin.' },
          viewer,
          now,
        })
      } else {
        // The status never changes (§6.2). Comparing updatedAt stops a double submit and
        // an escalation of an issue that someone changed a moment ago.
        const { count } = await tx.issue.updateMany({
          where: { id: issue.id, status: issue.status, updatedAt: new Date(issue.updatedAt) },
          data:
            kind === K.COORDINATOR_REQUEST
              ? { updatedAt: now }
              : { escalationLevel: level, lastEscalatedAt: now },
        })
        if (count === 0) {
          throw conflict(ERROR_CODE.NOT_ELIGIBLE, 'This issue was changed a moment ago. Reload it.')
        }
      }
      await tx.escalation.create({
        data: { issueId: issue.id, kind, level, ...input, photoUrl, createdAt: now },
      })
      await recordEvent(tx, issue.id, event, viewer, { note })
      for (const recipient of await recipientsOf(tx, issue, kind)) {
        await notify(tx, recipient, N.ESCALATED, issue.id, title, alert)
      }
      if (kind === K.STUDENT_APPLICATION) {
        await notify(
          tx,
          await categoryCoordinatorId(tx, issue.categoryId),
          N.ESCALATED,
          issue.id,
          'The student went to the admin',
          `${issue.code} was not solved after ${level} chances. Please keep working on it.`,
        )
      }
    })
    .catch(async (err) => {
      if (photoUrl) await deletePhotoFiles([photoUrl])
      throw err
    })
  await sendDetail(res, issue.id, viewer, 201)
})

/** What the sender is told, and what the timeline shows, when a message is answered. */
const describeAnswer = (issue, viewer, kind, { note, decision }) => ({
  [K.REMINDER]: {
    title: 'The coordinator answered',
    body: `${viewer.name} answered your reminder on ${issue.code}: ${note}`,
    event: E.ESCALATION_ACKNOWLEDGED,
    eventNote: note,
  },
  [K.STUDENT_APPLICATION]: {
    title: 'The admin answered you',
    body: `${issue.code}: ${note}`,
    event: E.ADMIN_ANSWERED,
    eventNote: 'The admin answered the student.',
  },
  [K.COORDINATOR_REQUEST]: {
    title: `The admin answered: ${ADMIN_DECISION_LABEL[decision]?.toLowerCase()}`,
    body: `${issue.code}: ${note}`,
    event: E.ADMIN_ANSWERED,
    eventNote: `Request to the admin: ${ADMIN_DECISION_LABEL[decision]?.toLowerCase()}.`,
  },
})

issueActionsRouter.post('/:idOrCode/escalations/:escId/ack', async (req, res) => {
  const viewer = req.viewer
  const { issue } = await loadIssue(req.params.idOrCode)
  const esc = issue.escalations.find((e) => e.id === req.params.escId)
  if (!esc) throw notFound('Escalation record not found.')
  if (!canAnswerEscalation(esc, issue, viewer)) {
    throw forbidden('You cannot answer this escalation.')
  }
  const alreadyDone = () => conflict(ERROR_CODE.INVALID_TRANSITION, 'This was already answered.')
  if (esc.ackAt) throw alreadyDone()
  const isRequest = esc.kind === K.COORDINATOR_REQUEST
  const answer = parseOrThrow(isRequest ? adminDecisionSchema : ackSchema, req.body)
  const { title, body, event, eventNote } = describeAnswer(issue, viewer, esc.kind, answer)[
    esc.kind
  ]

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.escalation.updateMany({
      // One answer covers every reminder still waiting.
      where:
        esc.kind === K.REMINDER
          ? { issueId: issue.id, kind: K.REMINDER, ackAt: null }
          : { id: esc.id, ackAt: null },
      data: {
        ackById: viewer.id,
        ackNote: answer.note,
        ackAt: new Date(),
        decision: answer.decision ?? null,
      },
    })
    if (count === 0) throw alreadyDone()
    await tx.issue.update({ where: { id: issue.id }, data: { updatedAt: new Date() } })
    await recordEvent(tx, issue.id, event, viewer, { note: eventNote })
    const sender = isRequest ? await categoryCoordinatorId(tx, issue.categoryId) : issue.reporterId
    await notify(tx, sender, N.ESCALATED, issue.id, title, body)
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
