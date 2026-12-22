import RiseText from '@/components/motion/RiseText.jsx'
import { Flag, Hourglass } from 'lucide-react'
import { Link } from 'react-router'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import { isForAdmin, isWaitingForAdmin } from '@/domain/escalation.js'
import { useIssuePath } from '@/hooks/useIssuePath.js'

/** Coordinator issue header: adds waiting reminders and admin matters (README §6, D-028). */
export default function IssueHeader({ issue, now }) {
  const pathFor = useIssuePath()
  const reminded = (issue.escalations ?? []).some((e) => !e.ackAt && !isForAdmin(e))
  return (
    <header className="mt-2 border-b border-rule pb-6">
      <p className="font-mono text-sm text-ink-2">{issue.code}</p>
      <h1 className="mt-1 font-display text-2xl font-normal text-ink sm:text-3xl">
        <RiseText key={issue.title}>{issue.title}</RiseText>
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <StatusBadge status={issue.status} />
        {issue.priority ? (
          <PriorityMark priority={issue.priority} />
        ) : (
          <span className="text-sm text-ink-2">Priority not set</span>
        )}
        <DeadlineMeter issue={issue} now={now} />
        {isWaitingForAdmin(issue) && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-warning">
            <Hourglass aria-hidden="true" className="size-4" />
            Waiting for admin
          </span>
        )}
        {reminded && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
            <Flag aria-hidden="true" className="size-4" />
            Reminder not answered, severity {issue.escalationLevel}
          </span>
        )}
      </div>
      {issue.duplicateOfCode && (
        <p className="mt-3 text-sm text-ink-2">
          Duplicate of{' '}
          <Link to={pathFor(issue.duplicateOfCode)} className="font-mono text-accent underline">
            {issue.duplicateOfCode}
          </Link>
          .
        </p>
      )}
    </header>
  )
}
