import {
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  PRIORITIES,
  ROLE,
  TERMINAL_STATUSES,
  isTerminal,
} from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { readPage, readSearch } from '../http/validate.js'
import { ISSUE_INCLUDE, presentIssue, toDomainIssue } from './view.js'

const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((p, i) => [p, i + 1]))
const MAX_PAGE_SIZE = 100

/** The part of GET /issues the database can filter directly (§12.1 query params). */
function buildWhere(viewer, query) {
  let scope = query.scope ?? (viewer.role === ROLE.COORDINATOR ? 'queue' : 'mine')
  // Students have no queue: anything but their own list is the public feed (§3.1).
  if (viewer.role === ROLE.STUDENT && scope !== 'mine') scope = 'public'

  const and = []
  if (scope === 'mine') and.push({ reporterId: viewer.id })
  if (scope === 'queue' && viewer.role === ROLE.COORDINATOR) {
    and.push({ categoryId: { in: viewer.categoryIds } }) // their categories only (§3.2)
  }
  if (scope === 'queue' && viewer.role === ROLE.STAFF) and.push({ assigneeId: viewer.id })
  if (scope === 'public') and.push({ status: { notIn: [S.WITHDRAWN, S.REJECTED] } })

  const asked = String(query.status ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  // Unknown statuses match nothing, as in the mock (they are never silently ignored).
  if (asked.length > 0) {
    and.push({ status: { in: asked.filter((s) => Object.values(S).includes(s)) } })
  }
  if (query.categoryId) and.push({ categoryId: String(query.categoryId) })
  if (query.blockId) and.push({ room: { floor: { blockId: String(query.blockId) } } })
  if (PRIORITIES.includes(query.priority)) and.push({ priority: query.priority })
  if (String(query.escalated) === 'true') {
    and.push({ escalationLevel: { gt: 0 }, status: { notIn: [...TERMINAL_STATUSES] } })
  }
  const q = readSearch(query.q)
  if (q) {
    const contains = { contains: q, mode: 'insensitive' }
    and.push({
      OR: [
        { code: contains },
        { title: contains },
        { room: { code: contains } },
        { room: { name: contains } },
      ],
    })
  }
  return { AND: and }
}

const deadlineTime = (issue, now) =>
  getDeadlineInfo(issue, now)?.deadline?.getTime() ?? Number.MAX_SAFE_INTEGER

const SORTS = {
  newest: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  oldest: (a, b) => a.reportedAt.localeCompare(b.reportedAt),
  priority: (a, b) =>
    (PRIORITY_RANK[b.priority ?? b.urgency] ?? 0) - (PRIORITY_RANK[a.priority ?? a.urgency] ?? 0) ||
    b.reportedAt.localeCompare(a.reportedAt),
}

/**
 * GET /issues. The database filters; deadline state and deadline order come
 * from domain/sla.js (never stored, §12.2), so they are applied here on the
 * matching rows' plain fields. Only the requested page is loaded in full.
 * shortcut: scans every matching issue's scalar columns; fine for one campus
 * (thousands of issues). Store deadline state if it ever gets slow.
 */
export async function listIssues(viewer, query, now = new Date()) {
  const rows = await prisma.issue.findMany({ where: buildWhere(viewer, query) })
  let items = rows.map(toDomainIssue)

  const wanted = { overdue: DEADLINE_STATE.OVERDUE, due_soon: DEADLINE_STATE.DUE_SOON }[
    query.deadline
  ]
  if (wanted) {
    items = items.filter((i) => !isTerminal(i.status) && getDeadlineInfo(i, now)?.state === wanted)
  }
  const sort =
    query.sort === 'deadline'
      ? (a, b) => deadlineTime(a, now) - deadlineTime(b, now)
      : Object.hasOwn(SORTS, query.sort)
        ? SORTS[query.sort]
        : SORTS.newest
  items.sort(sort)

  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(Number(query.pageSize)) || 20))
  const lastPage = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(lastPage, readPage(query.page))
  const pageIds = items.slice((page - 1) * pageSize, page * pageSize).map((i) => i.id)

  const full = await prisma.issue.findMany({
    where: { id: { in: pageIds } },
    include: ISSUE_INCLUDE,
  })
  const byId = new Map(full.map((row) => [row.id, row]))
  return {
    data: pageIds.map((id) => presentIssue(byId.get(id), viewer)),
    meta: { page, pageSize, total: items.length },
  }
}
