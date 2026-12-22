import {
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  MINUTE_MS,
  NOTIFICATION_TYPE,
  ROLE,
  TERMINAL_STATUSES,
} from '@/domain/constants.js'
import { getEscalationEligibility } from '@/domain/escalation.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { prisma } from './db.js'
import { closeStaleResolved } from './issues/autoClose.js'
import { toDomainIssue } from './issues/view.js'

const EVERY_MS = 5 * MINUTE_MS

/**
 * Tells people about deadlines (§5): the coordinator and the assignee when one is
 * close or missed, and the reporter when it is missed, because they may escalate.
 * Each person hears once per deadline state, so running this often is harmless.
 * shortcut: check-then-insert, so two API processes could both send one; add a
 * unique key on Notification if the API ever runs as more than one process.
 */
export async function sendDeadlineAlerts(now = new Date()) {
  const rows = await prisma.issue.findMany({
    where: { status: { notIn: [...TERMINAL_STATUSES, S.RESOLVED] } },
    include: { escalations: { select: { kind: true, ackAt: true } } },
  })
  const sent = await prisma.notification.findMany({
    where: { type: NOTIFICATION_TYPE.DEADLINE, issueId: { in: rows.map((r) => r.id) } },
    select: { userId: true, issueId: true, title: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  })
  const sentKey = (userId, issueId, title) => `${userId} ${issueId} ${title}`
  // Oldest first, so each key ends up with the time of its latest alert.
  const lastSent = new Map(
    sent.map((n) => [sentKey(n.userId, n.issueId, n.title), n.createdAt.getTime()]),
  )
  const coordinators = await prisma.user.findMany({
    where: { role: ROLE.COORDINATOR },
    select: { id: true, categories: { select: { id: true } } },
  })
  const coordinatorOf = new Map(coordinators.flatMap((c) => c.categories.map((k) => [k.id, c.id])))

  const alerts = []
  for (const row of rows) {
    const issue = toDomainIssue(row)
    // The coordinator's 48 h are over: the student decides what comes next (D-028).
    const student = { id: row.reporterId, role: ROLE.STUDENT }
    const { eligible, canApply } = getEscalationEligibility(issue, student, now)
    if (row.lastEscalatedAt && eligible) {
      const title = 'The 48 hours are over'
      const last = lastSent.get(sentKey(row.reporterId, row.id, title)) ?? 0
      if (last < row.lastEscalatedAt.getTime()) {
        const next = canApply ? ' or write to the admin' : ''
        alerts.push({
          userId: row.reporterId,
          type: NOTIFICATION_TYPE.DEADLINE,
          issueId: row.id,
          title,
          body: `${row.code} is still not solved. You can remind the coordinator again${next}.`,
        })
      }
    }

    const info = getDeadlineInfo(issue, now)
    const overdue = info?.state === DEADLINE_STATE.OVERDUE
    if (!overdue && info?.state !== DEADLINE_STATE.DUE_SOON) continue

    const title = overdue ? 'Deadline missed' : 'Deadline close'
    const work = row.status === S.REPORTED ? 'verification' : 'resolution'
    // Verifying starts a new clock, so an alert from the previous one does not count.
    const clockStart = info.deadline.getTime() - info.windowMs
    const tell = (userId, body) => {
      const already = lastSent.get(sentKey(userId, row.id, title)) >= clockStart
      if (!userId || already) return
      alerts.push({ userId, type: NOTIFICATION_TYPE.DEADLINE, issueId: row.id, title, body })
    }
    const label = info.label.charAt(0).toLowerCase() + info.label.slice(1)
    const body = `${row.code} ${work} is ${label}: ${row.title}`
    tell(coordinatorOf.get(row.categoryId), body)
    tell(row.assigneeId, body)
    if (overdue) {
      tell(
        row.reporterId,
        `${row.code} has passed its ${work} deadline.${eligible ? ' You can remind the coordinator.' : ''}`,
      )
    }
  }
  if (alerts.length > 0) await prisma.notification.createMany({ data: alerts })
  return alerts.length
}

/** Runs the timed work now and every five minutes. A failure is logged and retried next time. */
export function startJobs() {
  const run = async () => {
    try {
      await closeStaleResolved()
      await sendDeadlineAlerts()
    } catch (err) {
      console.error('Scheduled job failed:', err)
    }
  }
  run()
  setInterval(run, EVERY_MS)
}
