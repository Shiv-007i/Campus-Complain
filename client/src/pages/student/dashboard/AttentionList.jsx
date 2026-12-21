import InkUnderline from '@/components/motion/InkUnderline.jsx'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'

/**
 * "Needs your attention" (README §13.1): overdue, escalation-eligible and
 * awaiting-confirmation issues, each with the one-line reason the mock gives.
 */
export default function AttentionList({ items }) {
  return (
    <section aria-labelledby="attention-heading" className="min-w-0 lg:col-span-7">
      <div className="flex items-baseline justify-between gap-2 border-b border-rule pb-2">
        <h2 id="attention-heading" className="font-display text-xl font-semibold text-ink">
          Needs your attention
        </h2>
        <Link to={ROUTES.STUDENT_COMPLAINTS} className="ink-trigger text-sm text-accent">
          <InkUnderline>View all</InkUnderline>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="Nothing urgent right now">
            All of your active complaints are on track.
          </EmptyState>
        </div>
      ) : (
        <ul className="divide-y divide-rule border-b border-rule">
          {items.map(({ issue, reason }) => (
            <li key={issue.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-2">{issue.code}</span>
                    <StatusBadge status={issue.status} />
                  </div>
                  <Link
                    to={studentComplaintPath(issue.code)}
                    className="mt-1 block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                  >
                    {issue.title}
                  </Link>
                  <p className="mt-1 text-sm text-ink-2">{reason}</p>
                </div>
                <Link
                  to={studentComplaintPath(issue.code)}
                  aria-label={`Open ${issue.code}`}
                  className="inline-flex min-h-11 items-center gap-1 text-sm text-accent hover:underline"
                >
                  Open
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
