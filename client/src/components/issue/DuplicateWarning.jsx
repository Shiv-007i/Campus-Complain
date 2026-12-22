import { ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Button from '@/components/ui/Button.jsx'
import { formatRelative } from '@/domain/format.js'

/**
 * Calm inline duplicate warning panel shown when similar open issues exist
 * in the same category and room within the last 14 days (README §7.5).
 */
export default function DuplicateWarning({ issues, categoryName, roomLabel, onMeToo, pending }) {
  const [now] = useState(() => new Date())
  if (!issues || issues.length === 0) return null

  return (
    <section
      aria-label="Possible duplicate reports"
      className="mt-4 rounded-md border border-warning bg-surface p-4"
    >
      <p className="text-sm font-medium text-ink">
        {issues.length} open{' '}
        {issues.length === 1 ? 'report already exists' : 'reports already exist'} for {roomLabel} ·{' '}
        {categoryName}.
      </p>
      <p className="mt-1 text-xs text-ink-2">
        If yours is the same problem, add “Me too” instead of creating a duplicate. You can still
        submit below if this is a different issue.
      </p>
      <ul className="mt-3 divide-y divide-rule border-t border-rule">
        {issues.map((issue) => (
          <li
            key={issue.id}
            className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-ink-2">{issue.code}</span>
                <StatusBadge status={issue.status} />
                <span className="text-xs text-ink-2">{formatRelative(issue.reportedAt, now)}</span>
              </div>
              <Link
                to={studentComplaintPath(issue.code)}
                className="mt-1 block text-sm font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
              >
                {issue.title}
              </Link>
            </div>
            {/* Only the viewer's own reports carry a reporterId (§3.1). */}
            {issue.reporterId || issue.viewerAffected ? (
              <span className="text-sm text-ink-2">
                {issue.reporterId ? 'Your report' : 'You added “Me too”'}
              </span>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() => onMeToo(issue)}
              >
                <ThumbsUp aria-hidden="true" className="size-4" />
                Me too
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
