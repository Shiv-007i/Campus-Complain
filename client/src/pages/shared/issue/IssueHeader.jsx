import { Flag } from 'lucide-react'
import { Link } from 'react-router'
import { coordinatorIssuePath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'

/** Coordinator issue header: adds the unacknowledged-escalation flag (README §6.2). */
export default function IssueHeader({ issue, now }) {
  const unacked = (issue.escalations ?? []).some((e) => !e.ackAt)
  return (
    <header className="mt-2 border-b border-rule pb-6">
      <p className="font-mono text-sm text-ink-2">{issue.code}</p>
      <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
        {issue.title}
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <StatusBadge status={issue.status} />
        {issue.priority ? (
          <PriorityMark priority={issue.priority} />
        ) : (
          <span className="text-sm text-ink-2">Priority not set</span>
        )}
        <DeadlineMeter issue={issue} now={now} />
        {unacked && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
            <Flag aria-hidden="true" className="size-4" />
            Unacknowledged escalation, level {issue.escalationLevel}
          </span>
        )}
      </div>
      {issue.duplicateOfCode && (
        <p className="mt-3 text-sm text-ink-2">
          Duplicate of{' '}
          <Link
            to={coordinatorIssuePath(issue.duplicateOfCode)}
            className="font-mono text-accent underline"
          >
            {issue.duplicateOfCode}
          </Link>
          .
        </p>
      )}
    </header>
  )
}
