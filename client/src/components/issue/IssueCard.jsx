import { Flag, Users } from 'lucide-react'
import { Link } from 'react-router'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import { CATEGORIES } from '@/domain/constants.js'
import { formatRelative } from '@/domain/format.js'

/**
 * Mobile and dashboard card representation of an issue (README §13.1, §14.5, §14.6).
 * Uses hairline rules and the same domain-derived marks as IssueRow.
 */
export default function IssueCard({ issue, to, now = new Date(), showReporter = false }) {
  const category = CATEGORIES.find((c) => c.id === issue.categoryId)
  const updatedAt = issue.updatedAt ?? issue.reportedAt
  const level = issue.escalationLevel ?? 0
  const affectedCount = issue.affectedCount ?? 0

  return (
    <article className="flex flex-col gap-3 rounded-md border border-rule bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-ink-2">{issue.code}</span>
        <StatusBadge status={issue.status} />
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-display text-lg font-semibold text-ink">
          {to ? (
            <Link to={to} className="underline-offset-4 hover:text-accent hover:underline">
              {issue.title}
            </Link>
          ) : (
            issue.title
          )}
        </h3>
        <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-2">
          <CategoryIcon categoryId={issue.categoryId} className="size-4 shrink-0" />
          <span>{issue.location.label}</span>
          {category && <span aria-hidden="true">·</span>}
          {category && <span>{category.name}</span>}
        </p>
        {showReporter && issue.reporterName && (
          <p className="text-xs text-ink-2">
            Reported by {issue.reporterName}
            {issue.reporterIdentifier ? ` (${issue.reporterIdentifier})` : ''}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-3">
        {issue.priority ? (
          <PriorityMark priority={issue.priority} />
        ) : (
          <span className="text-sm text-ink-2">Priority not set</span>
        )}
        <DeadlineMeter issue={issue} now={now} />
        {level > 0 && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
            <Flag aria-hidden="true" className="size-4" />
            Escalated L{level}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-2">
        {updatedAt && <span>Updated {formatRelative(updatedAt, now)}</span>}
        {affectedCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden="true" className="size-3.5" />
            {affectedCount} affected
          </span>
        )}
      </div>
    </article>
  )
}
