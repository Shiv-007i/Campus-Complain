import { Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Figures from '@/components/ui/Figures.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { DAY_MS, DEADLINE_STATE as D, ISSUE_STATUS as S } from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useIssuePath } from '@/hooks/useIssuePath.js'
import { useIssues } from '@/hooks/useIssues.js'

function WorkItem({ issue, to, now }) {
  return (
    <li className="grid gap-x-6 gap-y-3 border-t border-rule py-4 sm:grid-cols-[1fr_auto] sm:items-start">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm text-ink-2">
          <CategoryIcon categoryId={issue.categoryId} className="size-4 shrink-0" />
          <span className="font-medium text-ink">{issue.location.label}</span>
        </p>
        <Link
          to={to}
          className="mt-1 block font-display text-lg font-semibold text-ink underline-offset-4 hover:text-accent hover:underline"
        >
          {issue.title}
        </Link>
        {issue.location.detail && <p className="text-sm text-ink-2">{issue.location.detail}</p>}
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
          <span className="font-mono text-xs">{issue.code}</span>
          {issue.reopenCount > 0 && <span className="text-warning">Reopened by the student</span>}
          {issue.affectedCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users aria-hidden="true" className="size-3.5" />
              {issue.affectedCount} more affected
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:flex-col sm:items-end">
        <DeadlineMeter issue={issue} now={now} />
        {issue.priority && <PriorityMark priority={issue.priority} />}
      </div>
    </li>
  )
}

function WorkSection({ id, title, issues, empty, pathFor, now }) {
  return (
    <section aria-labelledby={id}>
      <SectionHead id={id} title={title}>
        <span className="font-mono text-sm text-ink-2">{issues.length}</span>
      </SectionHead>
      {issues.length === 0 ? (
        <p className="text-ink-2">{empty}</p>
      ) : (
        <ul className="border-b border-rule">
          {issues.map((issue) => (
            <WorkItem key={issue.id} issue={issue} to={pathFor(issue.code)} now={now} />
          ))}
        </ul>
      )}
    </section>
  )
}

/** Maintenance staff home: their own assigned work, most urgent deadline first (P4-01). */
export default function WorkListPage() {
  const { user } = useAuth()
  const pathFor = useIssuePath()
  const [now] = useState(() => new Date())
  const active = useIssues({
    scope: 'queue',
    status: `${S.ASSIGNED},${S.IN_PROGRESS}`,
    sort: 'deadline',
    pageSize: 100,
  })
  const done = useIssues({ scope: 'queue', status: `${S.RESOLVED},${S.CLOSED}`, pageSize: 50 })

  const work = active.data?.data ?? []
  const finished = (done.data?.data ?? []).filter(
    (issue) => now - new Date(issue.resolvedAt) < 7 * DAY_MS,
  )
  const inState = (state) => work.filter((i) => getDeadlineInfo(i, now)?.state === state).length
  const failed = [active, done].find((query) => query.isError)

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={[user?.trade, user?.identifier].filter(Boolean).join(' · ')}
        title="Your work list"
        subtitle="Work assigned to you, the closest deadline first. Open an item to start it or mark it resolved."
      />

      {(active.isLoading || done.isLoading) && (
        <SkeletonGroup className="flex flex-col gap-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </SkeletonGroup>
      )}

      {failed && (
        <LoadError
          title="Could not load your work list"
          error={failed.error}
          onRetry={() => failed.refetch()}
        />
      )}

      {active.data && done.data && (
        <Reveal className="flex flex-col gap-10">
          <Figures
            items={[
              { label: 'Open work', value: work.length },
              { label: 'Overdue', value: inState(D.OVERDUE), tone: 'alert' },
              { label: 'Due soon', value: inState(D.DUE_SOON) },
              { label: 'Fixed in the last 7 days', value: finished.length },
            ]}
          />
          {work.length === 0 ? (
            <EmptyState title="No work assigned to you">
              You will get a notification when a coordinator assigns something.
            </EmptyState>
          ) : (
            <>
              <WorkSection
                id="in-progress-heading"
                title="In progress"
                empty="Nothing started yet."
                issues={work.filter((i) => i.status === S.IN_PROGRESS)}
                pathFor={pathFor}
                now={now}
              />
              <WorkSection
                id="to-start-heading"
                title="To start"
                empty="Everything assigned to you is under way."
                issues={work.filter((i) => i.status === S.ASSIGNED)}
                pathFor={pathFor}
                now={now}
              />
            </>
          )}
          {finished.length > 0 && (
            <WorkSection
              id="fixed-heading"
              title="Fixed in the last 7 days"
              issues={finished}
              pathFor={pathFor}
              now={now}
            />
          )}
        </Reveal>
      )}
    </div>
  )
}
