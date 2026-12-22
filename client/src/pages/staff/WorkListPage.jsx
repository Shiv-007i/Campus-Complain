import PageHeader from '@/components/layout/PageHeader.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Figures from '@/components/ui/Figures.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import {
  DAY_MS,
  DEADLINE_STATE as D,
  ISSUE_STATUS as S,
  WORK_STATUSES,
} from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useIssuePath } from '@/hooks/useIssuePath.js'
import { useIssues } from '@/hooks/useIssues.js'
import NextJob from '@/pages/staff/NextJob.jsx'
import { useNow } from '@/hooks/useNow.js'
import WorkSection from '@/pages/staff/WorkSection.jsx'

/** Maintenance staff home: their own assigned work, most urgent deadline first (P4-01). */
export default function WorkListPage() {
  const { user } = useAuth()
  const pathFor = useIssuePath()
  const now = useNow()
  const active = useIssues({
    scope: 'queue',
    status: WORK_STATUSES.join(','),
    sort: 'deadline',
    pageSize: 100,
  })
  const done = useIssues({ scope: 'queue', status: `${S.RESOLVED},${S.CLOSED}`, pageSize: 50 })

  // Reported in this person's trade, not given to anyone yet (D-026).
  const incoming = useIssues({ scope: 'trade', sort: 'newest', pageSize: 20 })

  const work = active.data?.data ?? []
  const finished = (done.data?.data ?? []).filter(
    (issue) => now - new Date(issue.resolvedAt) < 7 * DAY_MS,
  )
  const inState = (state) => work.filter((i) => getDeadlineInfo(i, now)?.state === state).length
  const queries = [active, done, incoming]
  // Work already started comes first; the list is sorted by deadline.
  const next = work.find((i) => i.status === S.IN_PROGRESS) ?? work[0]
  const failed = queries.filter((query) => query.isError)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={[user?.trade, user?.identifier].filter(Boolean).join(' · ')}
        title={`Hello, ${user.name.split(' ')[0]}`}
        subtitle="Your jobs for today, the closest deadline first."
      />

      {queries.some((query) => query.isLoading) && (
        <SkeletonGroup className="flex flex-col gap-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </SkeletonGroup>
      )}

      {failed.length > 0 && (
        <LoadError
          title="Could not load your work list"
          error={failed[0].error}
          onRetry={() => failed.forEach((query) => query.refetch())}
        />
      )}

      {queries.every((query) => query.data) && (
        <Reveal className="flex flex-col gap-8">
          {next && <NextJob issue={next} to={pathFor(next.code)} now={now} />}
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
            <WorkSection
              id="up-next-heading"
              title="Up next"
              empty="Nothing else is waiting for you."
              issues={work.filter((issue) => issue !== next)}
              pathFor={pathFor}
              now={now}
            />
          )}
          <WorkSection
            id="trade-heading"
            title="New in your trade"
            hint="Reported, but not given to anyone yet. The coordinator decides who takes each one."
            empty="Nothing new right now."
            issues={incoming.data.data}
            pathFor={pathFor}
            now={now}
          />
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
