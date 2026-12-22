import { Users } from 'lucide-react'
import { Link } from 'react-router'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import { ISSUE_STATUS as S } from '@/domain/constants.js'

/** One job: the place first, because that is where the person has to go (P4-01). */
export default function WorkItem({ issue, to, now }) {
  return (
    <li className="panel lift relative grid gap-x-6 gap-y-3 p-4 sm:grid-cols-[1fr_auto] sm:items-start sm:p-5">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm text-ink-2">
          <CategoryIcon categoryId={issue.categoryId} className="size-4 shrink-0 text-accent" />
          <span className="font-medium text-ink">{issue.location.label}</span>
        </p>
        {/* The link covers the whole box, so a thumb cannot miss it. */}
        <Link
          to={to}
          className="mt-1 block font-display text-lg font-semibold text-ink after:absolute after:inset-0 after:rounded-md"
        >
          {issue.title}
        </Link>
        {issue.location.detail && <p className="text-sm text-ink-2">{issue.location.detail}</p>}
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
          <span className="font-mono text-xs">{issue.code}</span>
          {issue.status === S.IN_PROGRESS && (
            <span className="font-medium text-accent">Started</span>
          )}
          {issue.reopenCount > 0 && <span className="text-warning">Reopened by the student</span>}
          {issue.affectedCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users aria-hidden="true" className="size-3.5" />
              {issue.affectedCount} more affected
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:flex-col sm:items-end">
        <DeadlineMeter issue={issue} now={now} />
        {issue.priority && <PriorityMark priority={issue.priority} />}
      </div>
    </li>
  )
}
