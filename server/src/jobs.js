import {
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  MINUTE_MS,
  NOTIFICATION_TYPE,
  TERMINAL_STATUSES,
} from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { prisma } from './db.js'
import { closeStaleResolved } from './issues/autoClose.js'
import { categoryCoordinatorId } from './issues/records.js'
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
  })
  const sent = await prisma.notification.findMany({
    where: { type: NOTIFICATION_TYPE.DEADLINE, issueId: { in: rows.map((r) => r.id) } },
    select: { userId: true, issueId: true, title: true, createdAt: true },
  })

  const alerts = []
  for (const row of rows) {
    const info = getDeadlineInfo(toDomainIssue(row), now)
    const overdue = info?.state === DEADLINE_STATE.OVERDUE
    if (!overdue && info?.state !== DEADLINE_STATE.DUE_SOON) continue

    const title = overdue ? 'Deadline missed' : 'Deadline close'
    const work = row.status === S.REPORTED ? 'verification' : 'resolution'
    // Verifying starts a new clock, so an alert from the previous one does not count.
    const clockStart = info.deadline.getTime() - info.windowMs
    const tell = (userId, body) => {
      const already = sent.some(
        (n) =>
          n.userId === userId &&
          n.issueId === row.id &&
          n.title === title &&
          n.createdAt.getTime() >= clockStart,
      )
      if (!userId || already) return
      alerts.push({ userId, type: NOTIFICATION_TYPE.DEADLINE, issueId: row.id, title, body })
    }
    const label = info.label.charAt(0).toLowerCase() + info.label.slice(1)
    const body = `${row.code} ${work} is ${label}: ${row.title}`
    tell(await categoryCoordinatorId(prisma, row.categoryId), body)
    tell(row.assigneeId, body)
    if (overdue) {
      tell(row.reporterId, `${row.code} has passed its ${work} deadline. You may escalate it.`)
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
