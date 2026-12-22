import { ArrowRight, Flag } from 'lucide-react'
import { Link } from 'react-router'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import { useIssuePath } from '@/hooks/useIssuePath.js'

function Thumbnail({ issue }) {
  const url = issue.photos[0]?.url
  // Seeded issues have a "demo:" marker instead of a real picture (README §7.2).
  if (url && !url.startsWith('demo:')) {
    return (
      <img src={url} alt="" className="size-14 shrink-0 rounded-sm bg-surface-2 object-cover" />
    )
  }
  return (
    <span className="grid size-14 shrink-0 place-items-center rounded-sm bg-surface-2 text-ink-2">
      <CategoryIcon categoryId={issue.categoryId} className="size-5" />
    </span>
  )
}

/** One issue as a single large link that names the next step ("Review", "Assign"). */
export default function IssuePanelRow({ issue, action, now }) {
  const pathFor = useIssuePath()
  return (
    <Link
      to={pathFor(issue.code)}
      className="group flex items-start gap-3 rounded-sm p-3 transition-colors duration-200 hover:bg-surface-2/60 sm:gap-4"
    >
      <Thumbnail issue={issue} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-ink group-hover:text-accent">{issue.title}</span>
        <span className="block text-sm text-ink-2">
          <span className="font-mono text-xs">{issue.code}</span> · {issue.location.label}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
          {issue.escalationLevel > 0 && (
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-danger">
              <Flag aria-hidden="true" className="size-4" />
              Severity {issue.escalationLevel}
            </span>
          )}
          {issue.priority ? (
            <PriorityMark priority={issue.priority} />
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-ink-2">
              Student says
              <PriorityMark priority={issue.urgency} />
            </span>
          )}
          <DeadlineMeter issue={issue} now={now} className="text-balance" />
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 self-center text-sm font-medium text-accent">
        <span className="max-sm:sr-only">{action}</span>
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-soft group-hover:translate-x-1"
        />
      </span>
    </Link>
  )
}
