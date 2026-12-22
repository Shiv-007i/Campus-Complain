import { formatInTimeZone } from 'date-fns-tz'
import { Router } from 'express'
import {
  DAY_MS,
  DEADLINE_STATE,
  ISSUE_STATUS as S,
  ROLE,
  SYSTEM_ROLE,
  TERMINAL_STATUSES,
  TIMEZONE,
  WORK_STATUSES,
  isTerminal,
} from '@/domain/constants.js'
import { getEscalationEligibility, isForAdmin } from '@/domain/escalation.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { requireRole } from '../middleware/auth.js'
import { autoCloseFirst } from '../issues/autoClose.js'
import { ISSUE_INCLUDE, presentIssue, toDomainIssue } from '../issues/view.js'

/** Role dashboards (§13.1). Counts use the shared SLA and escalation rules, like the mock. */
export const dashboardRouter = Router()
dashboardRouter.use(autoCloseFirst)

const isOverdue = (issue, now) =>
  !isTerminal(issue.status) && getDeadlineInfo(issue, now)?.state === DEADLINE_STATE.OVERDUE

/** The calendar day on campus, so "today" starts at midnight in India (§5.3). */
const campusDay = (date) => formatInTimeZone(date, TIMEZONE, 'yyyy-MM-dd')

// Academic, lab and library blocks every student uses; their hostel block is added (§22 q3).
const SHARED_BLOCK_CODES = ['A', 'B', 'C', 'LIB']

dashboardRouter.get('/student', requireRole(ROLE.STUDENT), async (req, res) => {
  const viewer = req.viewer
  const now = new Date()
  const rows = await prisma.issue.findMany({
    where: { reporterId: viewer.id },
    include: ISSUE_INCLUDE,
  })
  const mine = rows.map((row) => ({ row, issue: toDomainIssue(row) }))
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)

  const attention = []
  for (const { row, issue } of mine) {
    const shown = () => presentIssue(row, viewer)
    if (issue.status === S.RESOLVED) {
      attention.push({
        issue: shown(),
        reason: 'Marked resolved — tell us if it is really fixed within 72 h.',
        kind: 'RESOLVED',
      })
    } else if (getEscalationEligibility(issue, viewer, now).eligible) {
      attention.push({
        issue: shown(),
        reason: getEscalationEligibility(issue, viewer, now).canApply
          ? 'Still not solved. Remind the coordinator again or write to the admin.'
          : 'Late. You can remind the coordinator now.',
        kind: 'ESCALATE',
      })
    } else if (isOverdue(issue, now)) {
      attention.push({
        issue: shown(),
        reason: `${getDeadlineInfo(issue, now).label}.`,
        kind: 'OVERDUE',
      })
    }
  }

  const events = await prisma.issueEvent.findMany({
    where: { issue: { reporterId: viewer.id } },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      actor: { select: { id: true, name: true, role: true } },
      issue: { select: { code: true } },
    },
  })

  const blockCodes = [...SHARED_BLOCK_CODES]
  if (viewer.hostelRoom) blockCodes.push(viewer.hostelRoom.split('-')[0])
  const around = await prisma.issue.findMany({
    where: {
      reporterId: { not: viewer.id },
      status: { notIn: [...TERMINAL_STATUSES] },
      room: { floor: { block: { code: { in: blockCodes } } } },
    },
    orderBy: { reportedAt: 'desc' },
    take: 5,
    include: ISSUE_INCLUDE,
  })

  res.json({
    data: {
      counts: {
        open: mine.filter(({ issue }) => !isTerminal(issue.status)).length,
        needsAction: mine.filter(({ issue }) => issue.status === S.RESOLVED).length,
        overdue: mine.filter(({ issue }) => isOverdue(issue, now)).length,
        closedThisMonth: rows.filter(
          (r) => r.status === S.CLOSED && r.closedAt && r.closedAt.getTime() >= monthStart,
        ).length,
      },
      attention,
      recentActivity: events.map((e) => ({
        id: e.id,
        issueId: e.issueId,
        issueCode: e.issue.code,
        type: e.type,
        fromStatus: e.fromStatus,
        toStatus: e.toStatus,
        actor: e.actor ?? { role: SYSTEM_ROLE },
        note: e.note,
        createdAt: e.createdAt.toISOString(),
      })),
      aroundCampus: around.map((row) => presentIssue(row, viewer)),
    },
  })
})

dashboardRouter.get('/coordinator', requireRole(ROLE.COORDINATOR, ROLE.ADMIN), async (req, res) => {
  const viewer = req.viewer
  const now = new Date()
  const isAdmin = viewer.role === ROLE.ADMIN
  // Coordinators see their own categories only (§3.2); the admin sees all.
  const scope = isAdmin ? {} : { categoryId: { in: viewer.categoryIds } }

  // Every figure below is about open issues or the last day's fixes, so the history stays unread.
  const rows = await prisma.issue.findMany({
    where: {
      ...scope,
      OR: [
        { status: { notIn: [...TERMINAL_STATUSES] } },
        { resolvedAt: { gte: new Date(now.getTime() - DAY_MS) } },
      ],
    },
    include: ISSUE_INCLUDE,
  })
  const scoped = rows.map((row) => ({ row, issue: toDomainIssue(row) }))
  const awaiting = scoped.filter(({ issue }) => issue.status === S.REPORTED)

  const escalated = scoped
    .filter(
      ({ issue }) =>
        !isTerminal(issue.status) &&
        issue.escalations.some((e) => !e.ackAt && isForAdmin(e) === isAdmin),
    )
    .sort(
      (a, b) =>
        b.issue.escalationLevel - a.issue.escalationLevel ||
        (b.issue.lastEscalatedAt ?? '').localeCompare(a.issue.lastEscalatedAt ?? ''),
    )
    .map(({ row }) => presentIssue(row, viewer))

  const categories = await prisma.category.findMany({
    where: isAdmin ? {} : { id: { in: viewer.categoryIds } },
    orderBy: { id: 'asc' },
  })
  const categoryWorkload = categories.map((cat) => {
    const open = scoped.filter(
      ({ issue }) => issue.categoryId === cat.id && !isTerminal(issue.status),
    )
    return {
      categoryId: cat.id,
      name: cat.name,
      open: open.length,
      overdue: open.filter(({ issue }) => isOverdue(issue, now)).length,
    }
  })

  const staff = await prisma.user.findMany({
    where: {
      role: ROLE.STAFF,
      active: true,
      ...(isAdmin ? {} : { categories: { some: { id: { in: viewer.categoryIds } } } }),
    },
    orderBy: { identifier: 'asc' },
  })
  const loads = await prisma.issue.groupBy({
    by: ['assigneeId'],
    where: {
      assigneeId: { in: staff.map((s) => s.id) },
      status: { in: [...WORK_STATUSES] },
    },
    _count: { _all: true },
  })
  const loadById = new Map(loads.map((l) => [l.assigneeId, l._count._all]))

  res.json({
    data: {
      counts: {
        awaitingVerification: awaiting.length,
        verificationOverdue: awaiting.filter(
          ({ issue }) => getDeadlineInfo(issue, now)?.state === DEADLINE_STATE.OVERDUE,
        ).length,
        overdue: scoped.filter(({ issue }) => isOverdue(issue, now)).length,
        escalatedUnacked: escalated.length,
        resolvedToday: scoped.filter(
          ({ row }) => row.resolvedAt && campusDay(row.resolvedAt) === campusDay(now),
        ).length,
      },
      escalated,
      categoryWorkload,
      staffLoad: staff.map((m) => ({
        id: m.id,
        identifier: m.identifier,
        name: m.name,
        trade: m.trade,
        openAssignments: loadById.get(m.id) ?? 0,
      })),
    },
  })
})
