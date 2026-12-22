import { formatInTimeZone } from 'date-fns-tz'
import { Router } from 'express'
import {
  DAY_MS,
  DEADLINE_STATE,
  HOUR_MS,
  PRIORITY_LABEL,
  ROLE,
  STATUS_LABEL,
  TERMINAL_STATUSES,
  TIMEZONE,
  isTerminal,
} from '@/domain/constants.js'
import { formatLocationLabel } from '@/domain/format.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { requireRole } from '../middleware/auth.js'
import { toDomainIssue } from '../issues/view.js'

/** Figures and the CSV export. A coordinator gets their own categories, the admin everything. */
export const analyticsRouter = Router()
analyticsRouter.use(requireRole(ROLE.COORDINATOR, ROLE.ADMIN))

const PERIODS = [30, 90, 180]
const periodDays = (query) => (PERIODS.includes(Number(query.days)) ? Number(query.days) : 30)

const dayKey = (date) => formatInTimeZone(date, TIMEZONE, 'yyyy-MM-dd')
const average = (list) =>
  list.length === 0 ? null : list.reduce((sum, n) => sum + n, 0) / list.length

const loadIssues = (viewer, where = {}) =>
  prisma.issue.findMany({
    where: {
      ...(viewer.role === ROLE.COORDINATOR && { categoryId: { in: viewer.categoryIds } }),
      ...where,
    },
    include: {
      category: { select: { name: true } },
      room: { include: { floor: { include: { block: true } } } },
      reporter: { select: { identifier: true } },
      assignee: { select: { identifier: true, name: true } },
      affected: { select: { userId: true } },
    },
    orderBy: { reportedAt: 'desc' },
  })

const deadlineOf = (row, now) => getDeadlineInfo(toDomainIssue(row), now)

/** The headline figures for issues reported or resolved in [from, to). */
function summarise(rows, from, to, now) {
  const inside = (date) => date && date >= from && date < to
  const resolved = rows.filter((r) => inside(r.resolvedAt))
  const judged = resolved.map((r) => deadlineOf(r, now)?.state).filter(Boolean)
  return {
    reported: rows.filter((r) => inside(r.reportedAt)).length,
    resolved: resolved.length,
    averageHours: average(resolved.map((r) => (r.resolvedAt - r.reportedAt) / HOUR_MS)),
    onTimeRate:
      judged.length === 0
        ? null
        : judged.filter((state) => state === DEADLINE_STATE.MET).length / judged.length,
  }
}

const countBy = (rows, keyOf) => {
  const counts = new Map()
  for (const row of rows) counts.set(keyOf(row), (counts.get(keyOf(row)) ?? 0) + 1)
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

/** How many of the dates fall on each day (IST); empty dates are skipped. */
const countDays = (dates) => {
  const counts = new Map()
  for (const day of dates.filter(Boolean).map(dayKey)) counts.set(day, (counts.get(day) ?? 0) + 1)
  return counts
}

/**
 * GET /analytics?days=30|90|180.
 * shortcut: reads every issue of the period and the one before and counts in JavaScript,
 * so the SLA rule stays the shared one; move the counts to SQL beyond some tens of thousands of issues.
 */
analyticsRouter.get('/', async (req, res) => {
  const now = new Date()
  const days = periodDays(req.query)
  const from = new Date(now.getTime() - days * DAY_MS)
  const previousFrom = new Date(from.getTime() - days * DAY_MS)
  const rows = await loadIssues(req.viewer, {
    OR: [
      { reportedAt: { gte: previousFrom } },
      { resolvedAt: { gte: previousFrom } },
      { status: { notIn: [...TERMINAL_STATUSES] } }, // open now, however old
    ],
  })
  const reported = rows.filter((r) => r.reportedAt >= from)

  // One point per day for a month, one per week for longer periods.
  const step = days === 30 ? 1 : 7
  const reportedOn = countDays(rows.map((r) => r.reportedAt))
  const resolvedOn = countDays(rows.map((r) => r.resolvedAt))
  const trend = []
  for (let end = now.getTime(); end > from.getTime(); end -= step * DAY_MS) {
    const keys = new Set()
    for (let d = 0; d < step; d += 1) keys.add(dayKey(new Date(end - d * DAY_MS)))
    const total = (counts) => [...keys].reduce((sum, key) => sum + (counts.get(key) ?? 0), 0)
    trend.unshift({
      from: [...keys].at(-1),
      to: dayKey(new Date(end)),
      reported: total(reportedOn),
      resolved: total(resolvedOn),
    })
  }

  const categories = await prisma.category.findMany({
    where: req.viewer.role === ROLE.ADMIN ? {} : { id: { in: req.viewer.categoryIds } },
  })

  res.json({
    data: {
      days,
      current: summarise(rows, from, now, now),
      previous: summarise(rows, previousFrom, from, now),
      openNow: rows.filter((r) => !isTerminal(r.status)).length,
      overdueNow: rows.filter(
        (r) => !isTerminal(r.status) && deadlineOf(r, now)?.state === DEADLINE_STATE.OVERDUE,
      ).length,
      trend,
      categories: categories
        .map((category) => ({
          id: category.id,
          name: category.name,
          ...summarise(
            rows.filter((r) => r.categoryId === category.id),
            from,
            now,
            now,
          ),
        }))
        .sort((a, b) => b.reported - a.reported),
      blocks: countBy(reported, (r) => r.room.floor.block.name),
      rooms: countBy(reported, (r) => formatLocationLabel(r.room)).slice(0, 8),
    },
  })
})

const CSV_COLUMNS = [
  ['Code', (r) => r.code],
  ['Title', (r) => r.title],
  ['Category', (r) => r.category.name],
  ['Block', (r) => r.room.floor.block.name],
  ['Location', (r) => formatLocationLabel(r.room)],
  ['Status', (r) => STATUS_LABEL[r.status]],
  ['Urgency', (r) => PRIORITY_LABEL[r.urgency]],
  ['Priority', (r) => PRIORITY_LABEL[r.priority]],
  ['Reporter', (r) => r.reporter.identifier],
  ['Assigned to', (r) => r.assignee && `${r.assignee.name} (${r.assignee.identifier})`],
  ['Reported (IST)', (r) => r.reportedAt],
  ['Verified (IST)', (r) => r.verifiedAt],
  ['Resolved (IST)', (r) => r.resolvedAt],
  ['Closed (IST)', (r) => r.closedAt],
  ['Deadline', (r, now) => deadlineOf(r, now)?.label],
  ['Severity', (r) => r.escalationLevel],
  ['Times reopened', (r) => r.reopenCount],
  ['Rating', (r) => r.rating],
  ['Me too', (r) => r.affected.length],
]

export function csvCell(value) {
  if (value == null) return ''
  if (value instanceof Date) return formatInTimeZone(value, TIMEZONE, 'yyyy-MM-dd HH:mm')
  let text = String(value)
  // A title starting with = + - or @ would run as a formula in Excel.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  // Excel shows a 13-digit roll number as 2.6E+12 unless it is written as text.
  if (/^\d{12,}$/.test(text)) return `"=""${text}"""`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** GET /analytics/issues.csv?days= : issues reported in the period, one per row. */
analyticsRouter.get('/issues.csv', async (req, res) => {
  const now = new Date()
  const days = periodDays(req.query)
  const rows = await loadIssues(req.viewer, {
    reportedAt: { gte: new Date(now.getTime() - days * DAY_MS) },
  })
  const lines = [
    CSV_COLUMNS.map(([header]) => header),
    ...rows.map((row) => CSV_COLUMNS.map(([, read]) => csvCell(read(row, now)))),
  ].map((cells) => cells.join(','))
  res
    .type('text/csv')
    .attachment(`campusfix-issues-${dayKey(now)}-${days}-days.csv`)
    // The byte-order mark makes Excel read the file as UTF-8.
    .send(`\uFEFF${lines.join('\r\n')}\r\n`)
})
