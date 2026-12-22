import { ThumbsUp } from 'lucide-react'
import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Button from '@/components/ui/Button.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'

/**
 * Recent public issues in the student's usual blocks, with "Me too" (README §13.1).
 * The reporter is never shown (§3.1).
 */
export default function AroundCampus({ issues, now, onMeToo, pending }) {
  return (
    <section aria-labelledby="campus-heading" className="panel p-5 sm:p-6">
      <SectionHead id="campus-heading" title="Around campus">
        <span className="text-sm text-ink-2">Reporters stay anonymous</span>
      </SectionHead>

      {issues.length === 0 ? (
        <p className="text-ink-2">No open public issues in your usual blocks.</p>
      ) : (
        <ul className="divide-y divide-rule border-t border-rule">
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
                onClick={() => !pending && onMeToo(issue)}
                aria-disabled={pending || undefined}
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
