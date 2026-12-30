import {
  CONFIRM_WINDOW_MS,
  EVENT_TYPE,
  ISSUE_STATUS,
  NOTIFICATION_TYPE,
  SYSTEM_ROLE,
} from '@/domain/constants.js'
import { canTransition } from '@/domain/lifecycle.js'
import { inTransaction, prisma } from '../db.js'
import { notify, recordEvent } from './records.js'
import { toDomainIssue } from './view.js'

/**
 * Auto-close (§4.3): a RESOLVED issue with no reporter answer for 72 h becomes
 * CLOSED. jobs.js runs it on a timer; the middleware below also runs it before
 * issues are read, so nobody ever sees a stale status between two runs.
 */
export async function closeStaleResolved(now = new Date()) {
  const stale = await prisma.issue.findMany({
    where: {
      status: ISSUE_STATUS.RESOLVED,
      resolvedAt: { lte: new Date(now.getTime() - CONFIRM_WINDOW_MS) },
    },
  })
  for (const row of stale) {
    const system = { role: SYSTEM_ROLE }
    if (!canTransition(toDomainIssue(row), ISSUE_STATUS.CLOSED, system, now).allowed) continue
    await inTransaction(async (tx) => {
      // Only close it if nobody else changed it in the meantime.
      const { count } = await tx.issue.updateMany({
        where: { id: row.id, status: ISSUE_STATUS.RESOLVED },
        data: { status: ISSUE_STATUS.CLOSED, closedAt: now },
      })
      if (count === 0) return
      await recordEvent(tx, row.id, EVENT_TYPE.AUTO_CLOSED, null, {
        fromStatus: ISSUE_STATUS.RESOLVED,
        toStatus: ISSUE_STATUS.CLOSED,
        note: 'Closed automatically after 72 hours with no reporter response.',
      })
      await notify(
        tx,
        row.reporterId,
        NOTIFICATION_TYPE.STATUS_CHANGED,
        row.id,
        'Complaint closed automatically',
        `${row.code} was closed because 72 h passed after resolution.`,
      )
    })
  }
}

/** Express middleware form, for routers that read issues. */
export async function autoCloseFirst(_req, _res, next) {
  await closeStaleResolved()
  next()
}
