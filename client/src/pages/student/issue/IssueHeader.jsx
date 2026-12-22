import RiseText from '@/components/motion/RiseText.jsx'
import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'

/** Code, title, status, priority and deadline state (README §13.1 issue detail header). */
export default function IssueHeader({ issue, now }) {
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
          <span className="text-sm text-ink-2">Priority not set yet</span>
        )}
        <DeadlineMeter issue={issue} now={now} />
      </div>
      {issue.duplicateOfCode && (
        <p className="mt-3 text-sm text-ink-2">
          Marked as duplicate of{' '}
          <Link
            to={studentComplaintPath(issue.duplicateOfCode)}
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
