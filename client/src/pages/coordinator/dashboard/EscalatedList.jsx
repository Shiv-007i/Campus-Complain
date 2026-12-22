import { ArrowRight, Flag } from 'lucide-react'
import { Link } from 'react-router'
import { ISSUES_PATH } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useIssuePath } from '@/hooks/useIssuePath.js'

/**
 * Unacknowledged escalations (README §13.1). The mock already sorts level 2
 * first, so this list keeps the order it is given.
 */
export default function EscalatedList({ issues, now }) {
  const { user } = useAuth()
  const pathFor = useIssuePath()
  return (
    <section aria-labelledby="escalated-heading">
      <SectionHead id="escalated-heading" title="Escalated issues">
        <Link
          to={`${ISSUES_PATH[user.role]}?tab=escalated`}
          className="text-sm text-accent hover:underline"
        >
          View escalated queue
        </Link>
      </SectionHead>

      {issues.length === 0 ? (
        <p className="text-ink-2">Every escalation has been acknowledged.</p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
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
                  to={pathFor(issue.code)}
                  className="mt-1 block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  {issue.title}
                </Link>
                <p className="text-sm text-ink-2">{issue.location.label}</p>
              </div>
              <Link
                to={pathFor(issue.code)}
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
