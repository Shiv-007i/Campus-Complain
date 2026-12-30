import {
  EVENT_TYPE as E,
  ERROR_CODE,
  ISSUE_STATUS as S,
  PRIORITY_LABEL,
  RATING_MAX,
  NOTIFICATION_TYPE as N,
  REJECT_REASON,
  ROLE,
  isTerminal,
} from '@/domain/constants.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import { isEmpty } from '../db.js'
import { conflict, validationError } from '../http/errors.js'
import { categoryCoordinatorId, clearStaffAlerts, notify, recordEvent } from './records.js'

/*
 * What each legal transition (§4.2) changes. canTransition() in the shared
 * domain module has already said yes and named the action; this file only
 * writes the result. Each plan returns the issue fields to set, the timeline
 * event and `tell`: one [userId, type, title, body] per person to notify.
 */

/** What changed, followed by the person's own note if they wrote one. */
const withNote = (change, note) => (note ? `${change} ${note}` : change)

async function verify({ issue, input, now }) {
  return {
    data: {
      priority: input.priority,
      verifiedAt: now,
      resolutionDeadline: getResolutionDeadline(now.toISOString(), input.priority),
    },
    note: withNote(`Final priority set to ${PRIORITY_LABEL[input.priority]}.`, input.note),
    tell: [
      [
        issue.reporterId,
        N.STATUS_CHANGED,
        'Complaint verified',
        `${issue.code} was verified with priority ${PRIORITY_LABEL[input.priority]}.`,
      ],
    ],
  }
}

async function reject({ tx, issue, input }) {
  let duplicateOfId = null
  if (input.rejectReason === REJECT_REASON.DUPLICATE) {
    const target = await tx.issue.findFirst({
      where: { OR: [{ id: input.duplicateOfId }, { code: input.duplicateOfId }] },
    })
    // The original must be another issue that is still open (§4.2).
    if (!target || target.id === issue.id || isTerminal(target.status)) {
      throw validationError(
        { duplicateOfId: 'Choose another open issue' },
        'Choose another open issue as the original.',
      )
    }
    duplicateOfId = target.id
  }
  return {
    data: { rejectReason: input.rejectReason, duplicateOfId },
    note: input.note,
    tell: [
      [
        issue.reporterId,
        N.STATUS_CHANGED,
        'Complaint rejected',
        `${issue.code} was rejected: ${input.note}`,
      ],
    ],
  }
}

async function withdraw({ input }) {
  return { data: {}, note: input.note || 'Withdrawn by the reporter.' }
}

async function assign({ tx, issue, input, now }) {
  const staff = await tx.user.findFirst({
    where: { id: input.assigneeId, role: ROLE.STAFF, active: true },
  })
  if (!staff) {
    throw validationError({ assigneeId: 'Choose a valid staff member' }, 'Staff member not found.')
  }
  if (issue.status === S.ASSIGNED && issue.assigneeId === staff.id) {
    throw validationError(
      { assigneeId: 'Already assigned to this staff member' },
      'Choose a different staff member.',
    )
  }
  return {
    data: { assigneeId: staff.id, assignedAt: now },
    eventType: E.ASSIGNED,
    note: withNote(`Assigned to ${staff.name} (${staff.trade}).`, input.note),
    tell: [
      [
        issue.reporterId,
        N.ASSIGNED,
        'Staff assigned',
        `${issue.code} was assigned to ${staff.name} (${staff.trade}).`,
      ],
      [staff.id, N.ASSIGNED, 'New work assigned to you', `${issue.code}: ${issue.title}`],
      // On a reassignment the previous person should stop working on it.
      issue.assigneeId && [
        issue.assigneeId,
        N.ASSIGNED,
        'Work moved to someone else',
        `${issue.code} is now with ${staff.name}. No action needed from you.`,
      ],
    ].filter(Boolean),
  }
}

async function start({ issue, input, now }) {
  return {
    data: { startedAt: now },
    note: input.note || 'Work started.',
    tell: [
      [issue.reporterId, N.STATUS_CHANGED, 'Work started', `${issue.code} is now in progress.`],
    ],
  }
}

async function resolve({ issue, input, now, photoUrl }) {
  return {
    data: { resolvedAt: now },
    photo: photoUrl && { url: photoUrl, kind: 'RESOLUTION' }, // the "after" photo (§4.2)
    note: input.note,
    tell: [
      [
        issue.reporterId,
        N.RESOLVED,
        'Please confirm the fix',
        `${issue.code} was marked resolved. Tell us if it is really fixed within 72 h.`,
      ],
    ],
  }
}

async function confirmFix({ tx, issue, input, now }) {
  const { rating = null, feedback } = input
  const review = rating && `Rated ${rating} of ${RATING_MAX}.`
  return {
    data: { closedAt: now, rating, feedback: feedback || null },
    note: ['Confirmed fixed by the reporter.', review, feedback].filter(Boolean).join(' '),
    // The people behind the fix see the review.
    tell: review
      ? [await categoryCoordinatorId(tx, issue.categoryId), issue.assigneeId].map((userId) => [
          userId,
          N.STATUS_CHANGED,
          'The student reviewed the fix',
          `${issue.code}: ${[review, feedback].filter(Boolean).join(' ')}`,
        ])
      : [],
  }
}

async function reopen({ tx, issue, input, now, photoUrl }) {
  // The same assignee keeps it (§4.2). A bad fix uses up a chance and starts the next 48 h (D-028).
  return {
    data: {
      reopenCount: { increment: 1 },
      escalationLevel: { increment: 1 },
      lastEscalatedAt: now,
      resolvedAt: null,
    },
    photo: photoUrl && { url: photoUrl, kind: 'REPORT' },
    eventType: E.REOPENED,
    note: input.note,
    tell: [await categoryCoordinatorId(tx, issue.categoryId), issue.assigneeId].map((userId) => [
      userId,
      N.STATUS_CHANGED,
      'The student says it is not fixed',
      `${issue.code} came back. It should be fixed properly within 48 h.`,
    ]),
  }
}

const PLANS = {
  VERIFY: verify,
  REJECT: reject,
  WITHDRAW: withdraw,
  ASSIGN: assign,
  REASSIGN: assign,
  START: start,
  RESOLVE: resolve,
  CONFIRM_FIX: confirmFix,
  REOPEN: reopen,
}

/**
 * Applies one transition inside a transaction. `issue` is the domain-shaped
 * issue, `action` comes from canTransition, `input` is already validated.
 */
export async function applyTransition(tx, { issue, to, action, input, viewer, now, photoUrl }) {
  const plan = await PLANS[action]({ tx, issue, input, now, photoUrl })

  // Only move it if it is still in the status we checked; a second click or a
  // colleague acting at the same moment gets a clear refusal instead of a double change.
  // The assignee is checked too, because a reassignment keeps the status.
  const { count } = await tx.issue.updateMany({
    where: {
      id: issue.id,
      status: issue.status,
      ...(issue.assigneeId ? { assigneeId: issue.assigneeId } : isEmpty('assigneeId')),
    },
    data: { ...plan.data, status: to },
  })
  if (count === 0) {
    throw conflict(
      ERROR_CODE.INVALID_TRANSITION,
      'This issue was changed by someone else. Reload it and try again.',
    )
  }
  if (plan.photo) await tx.issuePhoto.create({ data: { issueId: issue.id, ...plan.photo } })
  await recordEvent(tx, issue.id, plan.eventType ?? E.STATUS_CHANGED, viewer, {
    fromStatus: issue.status,
    toStatus: to,
    note: plan.note,
  })
  if (to === S.REJECTED || to === S.WITHDRAWN || plan.eventType === E.ASSIGNED) {
    await clearStaffAlerts(tx, issue.id)
  }
  for (const [userId, type, title, body] of plan.tell ?? []) {
    await notify(tx, userId, type, issue.id, title, body)
  }
}
