import { ThumbsUp } from 'lucide-react'
import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Button from '@/components/ui/Button.jsx'

/**
 * Recent public issues in the student's usual blocks, with "Me too" (README §13.1).
 * The reporter is never shown (§3.1).
 */
export default function AroundCampus({ issues, now, onMeToo, pending }) {
  return (
    <section aria-labelledby="campus-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-2">
        <h2 id="campus-heading" className="font-display text-xl font-semibold text-ink">
          Around campus
        </h2>
        <span className="text-xs text-ink-2">Reporter identities are hidden for privacy</span>
      </div>

      {issues.length === 0 ? (
        <p className="mt-4 text-sm text-ink-2">No open public issues in your usual blocks.</p>
      ) : (
        <ul className="divide-y divide-rule border-b border-rule">
          {issues.map((issue) => (
            <li
              key={issue.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-2">{issue.code}</span>
                  <StatusBadge status={issue.status} />
                  <DeadlineMeter issue={issue} now={now} />
                </div>
                <Link
                  to={studentComplaintPath(issue.code)}
                  className="mt-1 block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  {issue.title}
                </Link>
                <p className="text-sm text-ink-2">{issue.location.label} · Reported by a student</p>
              </div>
              <Button
                variant={issue.viewerAffected ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => onMeToo(issue)}
                disabled={pending}
                aria-pressed={issue.viewerAffected}
              >
                <ThumbsUp aria-hidden="true" className="size-4" />
                Me too ({issue.affectedCount})
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
