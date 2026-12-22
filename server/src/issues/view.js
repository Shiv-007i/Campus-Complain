import { ROLE, SYSTEM_ROLE } from '@/domain/constants.js'
import { canSeeReporterIdentity } from '@/domain/actors.js'
import { visibleEscalation } from '@/domain/escalation.js'
import { formatLocationLabel } from '@/domain/format.js'

/**
 * Turns database rows into the §12.2 issue object. The same plain object is
 * what the shared domain rules (lifecycle, SLA, escalation) expect, so the
 * server and the website decide everything with identical inputs.
 */

/** Relations needed to show an issue in a list or on its page. */
export const ISSUE_INCLUDE = {
  room: { select: { code: true, name: true, floorId: true, floor: { select: { blockId: true } } } },
  category: { select: { name: true } },
  assignee: { select: { id: true, name: true, trade: true } },
  reporter: {
    select: { id: true, name: true, identifier: true, section: true, hostelRoom: true },
  },
  duplicateOf: { select: { code: true } },
  photos: { select: { id: true, url: true, kind: true }, orderBy: { createdAt: 'asc' } },
  escalations: { orderBy: { createdAt: 'asc' } },
  affected: { select: { userId: true } },
}

/** Extra relations for the issue page: the timeline and the comments. */
export const ISSUE_DETAIL_INCLUDE = {
  ...ISSUE_INCLUDE,
  events: {
    orderBy: { createdAt: 'asc' },
    include: { actor: { select: { id: true, name: true, role: true } } },
  },
  comments: {
    orderBy: { createdAt: 'asc' },
    include: { author: { select: { id: true, name: true, role: true } } },
  },
}

const iso = (date) => (date ? date.toISOString() : null)

/** Scalar issue fields in the domain shape (ISO strings, nested location). */
export function toDomainIssue(row) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    categoryId: row.categoryId,
    location: row.room
      ? {
          blockId: row.room.floor.blockId,
          floorId: row.room.floorId,
          roomId: row.roomId,
          detail: row.locationDetail,
          label: formatLocationLabel(row.room),
        }
      : { roomId: row.roomId, detail: row.locationDetail },
    urgency: row.urgency,
    priority: row.priority,
    status: row.status,
    reporterId: row.reporterId,
    assigneeId: row.assigneeId,
    photos: row.photos ?? [],
    reportedAt: iso(row.reportedAt),
    verifiedAt: iso(row.verifiedAt),
    assignedAt: iso(row.assignedAt),
    startedAt: iso(row.startedAt),
    resolvedAt: iso(row.resolvedAt),
    closedAt: iso(row.closedAt),
    verificationDeadline: iso(row.verificationDeadline),
    resolutionDeadline: iso(row.resolutionDeadline),
    escalationLevel: row.escalationLevel,
    lastEscalatedAt: iso(row.lastEscalatedAt),
    reopenCount: row.reopenCount,
    duplicateOfId: row.duplicateOfId,
    rejectReason: row.rejectReason,
    rating: row.rating ?? null,
    feedback: row.feedback ?? null,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
    escalations: (row.escalations ?? []).map((e) => ({
      ...e,
      createdAt: iso(e.createdAt),
      ackAt: iso(e.ackAt),
    })),
  }
}

/** An issue as the viewer may see it: reporter hidden from other students (§3.1). */
export function presentIssue(row, viewer) {
  const issue = toDomainIssue(row)
  const affected = row.affected ?? []
  const showReporter = canSeeReporterIdentity(issue, viewer)
  const out = {
    ...issue,
    escalations: issue.escalations.map((e) => visibleEscalation(e, issue, viewer)),
    affectedCount: affected.length,
    viewerAffected: affected.some((a) => a.userId === viewer.id),
    categoryName: row.category?.name ?? issue.categoryId,
    assignee: row.assignee ?? null,
    duplicateOfCode: row.duplicateOf?.code ?? null,
    reporter: showReporter ? (row.reporter ?? null) : null,
  }
  if (!showReporter) delete out.reporterId
  return out
}

// Stands in for the reporter on timeline events and comments other students see (§3.1).
const ANONYMOUS_REPORTER = { role: ROLE.STUDENT, name: 'The reporter' }

/** The issue page: the issue plus its timeline and comments, reporter masked if needed. */
export function presentIssueDetail(row, viewer) {
  const issue = presentIssue(row, viewer)
  const hide = !canSeeReporterIdentity(toDomainIssue(row), viewer)
  const mask = (person) => (hide && person?.id === row.reporterId ? ANONYMOUS_REPORTER : person)
  return {
    ...issue,
    events: row.events.map((e) => ({
      id: e.id,
      issueId: e.issueId,
      type: e.type,
      fromStatus: e.fromStatus,
      toStatus: e.toStatus,
      actor: e.actor ? mask(e.actor) : { role: SYSTEM_ROLE },
      note: e.note,
      createdAt: iso(e.createdAt),
    })),
    comments: row.comments.map((c) => ({
      id: c.id,
      issueId: c.issueId,
      author: mask(c.author),
      body: c.body,
      createdAt: iso(c.createdAt),
    })),
  }
}
