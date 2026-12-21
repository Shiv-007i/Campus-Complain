import { ArrowRight, Flag } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES, coordinatorIssuePath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'

/**
 * Unacknowledged escalations (README §13.1). The mock already sorts level 2
 * first, so this list keeps the order it is given.
 */
export default function EscalatedList({ issues, now }) {
  return (
    <section aria-labelledby="escalated-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-2">
        <h2 id="escalated-heading" className="font-display text-xl font-semibold text-ink">
          Escalated issues
        </h2>
        <Link
          to={`${ROUTES.COORDINATOR_ISSUES}?tab=escalated`}
          className="text-sm text-accent hover:underline"
        >
          View escalated queue
        </Link>
      </div>

      {issues.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No unacknowledged escalations">
            Every escalation in your categories has been acknowledged.
          </EmptyState>
        </div>
      ) : (
        <ul className="divide-y divide-rule border-b border-rule">
          {issues.map((issue) => (
            <li
              key={issue.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-sm border border-danger bg-surface px-1.5 py-0.5 font-mono text-xs font-semibold text-danger">
                    <Flag aria-hidden="true" className="size-3" />
                    Level {issue.escalationLevel}
                  </span>
                  <span className="font-mono text-xs text-ink-2">{issue.code}</span>
                  <StatusBadge status={issue.status} />
                  {issue.priority && <PriorityMark priority={issue.priority} />}
                  <DeadlineMeter issue={issue} now={now} />
                </div>
                <Link
                  to={coordinatorIssuePath(issue.code)}
                  className="mt-1 block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  {issue.title}
                </Link>
                <p className="text-sm text-ink-2">{issue.location.label}</p>
              </div>
              <Link
                to={coordinatorIssuePath(issue.code)}
                aria-label={`Review ${issue.code}`}
                className="inline-flex min-h-11 items-center gap-1 text-sm text-accent hover:underline"
              >
                Review
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
