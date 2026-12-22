import { Flag } from 'lucide-react'
import { Link } from 'react-router'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import { formatDateTime, formatRelative } from '@/domain/format.js'

/**
 * One complaint row inside a semantic <table> (README §13.1, §14.6).
 * Code sits in the row header cell so screen readers announce the row by its code.
 * Deadline state is derived by DeadlineMeter via domain/sla.js.
 */
export default function IssueRow({ issue, to, linkState, now = new Date(), showReporter = false }) {
  const updatedAt = issue.updatedAt ?? issue.reportedAt
  const level = issue.escalationLevel ?? 0

  return (
    <tr className="transition-colors duration-200 hover:bg-surface-2/50 focus-within:bg-surface-2/50">
      <th
        scope="row"
        className="px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 font-mono text-xs font-normal whitespace-nowrap xl:text-sm text-ink"
      >
        {to ? (
          <Link
            to={to}
            state={linkState}
            className="text-accent underline-offset-4 hover:underline"
          >
            {issue.code}
          </Link>
        ) : (
          issue.code
        )}
      </th>
      <td className="min-w-36 xl:min-w-44 px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 text-sm text-ink">
        <div className="flex flex-col gap-1">
          {to ? (
            <Link
              to={to}
              state={linkState}
              className="font-medium text-ink underline-offset-4 hover:underline"
            >
              {issue.title}
            </Link>
          ) : (
            <span className="font-medium">{issue.title}</span>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
            {level > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-danger">
                <Flag aria-hidden="true" className="size-3.5" />
                Severity {level}
              </span>
            )}
            {showReporter && issue.reporterName && (
              <span>
                {issue.reporterName}
                {issue.reporterIdentifier ? ` · ${issue.reporterIdentifier}` : ''}
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="min-w-28 xl:min-w-32 px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 text-sm text-ink-2">
        <span className="inline-flex items-start gap-1.5">
          <CategoryIcon categoryId={issue.categoryId} className="mt-0.5 size-4 shrink-0" />
          <span>{issue.location.label}</span>
        </span>
      </td>
      <td className="px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 whitespace-nowrap">
        <StatusBadge status={issue.status} />
      </td>
      <td className="px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 whitespace-nowrap">
        {issue.priority ? (
          <PriorityMark priority={issue.priority} />
        ) : (
          <span className="text-sm text-ink-2">Not set</span>
        )}
      </td>
      {/* The deadline label is the longest cell; letting it wrap gives the title room. */}
      <td className="min-w-36 xl:min-w-40 px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5">
        <DeadlineMeter issue={issue} now={now} />
      </td>
      <td className="hidden xl:table-cell min-w-26 px-2 py-3 xl:px-3 align-top first:pl-5 last:pr-5 text-sm text-ink-2">
        {updatedAt ? (
          <time dateTime={updatedAt} title={formatDateTime(updatedAt)}>
            {formatRelative(updatedAt, now)}
          </time>
        ) : (
          '—'
        )}
      </td>
    </tr>
  )
}
