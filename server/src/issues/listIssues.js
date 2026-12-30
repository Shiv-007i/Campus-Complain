import {
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  PRIORITIES,
  ROLE,
  TERMINAL_STATUSES,
  isTerminal,
} from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { isEmpty, prisma } from '../db.js'
import { readPage, readSearch } from '../http/validate.js'
import { ISSUE_INCLUDE, presentIssue, toDomainIssue } from './view.js'

const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((p, i) => [p, i + 1]))
const MAX_PAGE_SIZE = 100

/** The part of GET /issues the database can filter directly (§12.1 query params). */
function buildWhere(viewer, query) {
  let scope = query.scope ?? (viewer.role === ROLE.COORDINATOR ? 'queue' : 'mine')
  // Students have no queue: anything but their own list is the public feed (§3.1).
  if (viewer.role === ROLE.STUDENT && scope !== 'mine') scope = 'public'

  // A scope nobody uses must not show more than the public feed does.
  if (!['mine', 'queue', 'trade', 'public'].includes(scope)) scope = 'public'

  const and = []
  if (scope === 'mine') and.push({ reporterId: viewer.id })
  if (scope === 'queue' && viewer.role === ROLE.COORDINATOR) {
    and.push({ categoryId: { in: viewer.categoryIds } }) // their categories only (§3.2)
  }
  if (scope === 'queue' && viewer.role === ROLE.STAFF) and.push({ assigneeId: viewer.id })
  // Issues in the person's trade that nobody has been given yet (D-026).
  if (scope === 'trade') {
    and.push({
      categoryId: { in: viewer.categoryIds },
      ...isEmpty('assigneeId'),
      status: { in: [S.REPORTED, S.VERIFIED] },
    })
  }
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

// Finished issues have nothing left to do, so they come after everything that is still due.
const deadlineTime = (issue, now) =>
  isTerminal(issue.status)
    ? Number.MAX_SAFE_INTEGER
    : (getDeadlineInfo(issue, now)?.deadline?.getTime() ?? Number.MAX_SAFE_INTEGER)

const SORTS = {
  newest: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  oldest: (a, b) => a.reportedAt.localeCompare(b.reportedAt),
  priority: (a, b) =>
    (PRIORITY_RANK[b.priority ?? b.urgency] ?? 0) - (PRIORITY_RANK[a.priority ?? a.urgency] ?? 0) ||
    b.reportedAt.localeCompare(a.reportedAt),
}

// Orders the database can do itself; the id keeps equal times in one order across pages.
const DB_ORDER = {
  newest: [{ updatedAt: 'desc' }, { id: 'asc' }],
  oldest: [{ reportedAt: 'asc' }, { id: 'asc' }],
}

// All the sorts above and domain/sla.js need, so long descriptions stay in the database.
const SORT_FIELDS = {
  id: true,
  status: true,
  escalationLevel: true,
  lastEscalatedAt: true,
  reopenCount: true,
  priority: true,
  urgency: true,
  reportedAt: true,
  verifiedAt: true,
  resolvedAt: true,
  updatedAt: true,
}

/**
 * GET /issues. The database filters, and sorts and pages the plain lists. Deadline
 * state and deadline order come from domain/sla.js (never stored, §12.2), and priority
 * order mixes two columns, so those are applied here on the matching rows' few fields.
 * Only the requested page is loaded in full.
 * shortcut: those sorts read every matching issue; fine for one campus
 * (thousands of issues). Store deadline state if it ever gets slow.
 */
export async function listIssues(viewer, query, now = new Date()) {
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(Number(query.pageSize)) || 20))
  const pageMeta = (total) => {
    const lastPage = Math.max(1, Math.ceil(total / pageSize))
    return { page: Math.min(lastPage, readPage(query.page)), pageSize, total }
  }
  const wanted = { overdue: DEADLINE_STATE.OVERDUE, due_soon: DEADLINE_STATE.DUE_SOON }[
    query.deadline
  ]
  const where = buildWhere(viewer, query)
  if (wanted) where.AND.push({ status: { notIn: [...TERMINAL_STATUSES] } })
  const inMemorySort = query.sort === 'deadline' || query.sort === 'priority'
  if (!wanted && !inMemorySort) {
    const meta = pageMeta(await prisma.issue.count({ where }))
    const rows = await prisma.issue.findMany({
      where,
      include: ISSUE_INCLUDE,
      orderBy: query.sort === 'oldest' ? DB_ORDER.oldest : DB_ORDER.newest,
      skip: (meta.page - 1) * pageSize,
      take: pageSize,
    })
    return { data: rows.map((row) => presentIssue(row, viewer)), meta }
  }

  let items = (await prisma.issue.findMany({ where, select: SORT_FIELDS })).map(toDomainIssue)
  if (wanted) items = items.filter((i) => getDeadlineInfo(i, now)?.state === wanted)
  // Worked out once per issue, not once per comparison.
  const dueAt = new Map(items.map((i) => [i.id, deadlineTime(i, now)]))
  const sort =
    query.sort === 'deadline'
      ? (a, b) => dueAt.get(a.id) - dueAt.get(b.id)
      : Object.hasOwn(SORTS, query.sort)
        ? SORTS[query.sort]
        : SORTS.newest
  // The escalated list puts the most used-up issues on top (D-028).
  const bySeverity = String(query.escalated) === 'true'
  items.sort((a, b) => (bySeverity && b.escalationLevel - a.escalationLevel) || sort(a, b))

  const meta = pageMeta(items.length)
  const pageIds = items.slice((meta.page - 1) * pageSize, meta.page * pageSize).map((i) => i.id)

  const full = await prisma.issue.findMany({
    where: { id: { in: pageIds } },
    include: ISSUE_INCLUDE,
  })
  const byId = new Map(full.map((row) => [row.id, row]))
  return { data: pageIds.map((id) => presentIssue(byId.get(id), viewer)), meta }
}
