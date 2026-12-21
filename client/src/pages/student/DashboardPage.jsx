import { formatInTimeZone } from 'date-fns-tz'
import { ArrowRight, FilePlus2, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Timestamp from '@/components/issue/Timestamp.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { EVENT_TYPE, STATUS_LABEL, TIMEZONE } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useStudentDashboard } from '@/hooks/useDashboard.js'
import { useToggleMeToo } from '@/hooks/useIssues.js'

const EVENT_LABEL = {
  [EVENT_TYPE.CREATED]: 'Reported',
  [EVENT_TYPE.EDITED]: 'Edited',
  [EVENT_TYPE.PRIORITY_CHANGED]: 'Priority changed',
  [EVENT_TYPE.ASSIGNED]: 'Assigned',
  [EVENT_TYPE.ESCALATED]: 'Escalated',
  [EVENT_TYPE.ESCALATION_ACKNOWLEDGED]: 'Escalation acknowledged',
  [EVENT_TYPE.COMMENTED]: 'Comment added',
  [EVENT_TYPE.REOPENED]: 'Reopened',
  [EVENT_TYPE.AUTO_CLOSED]: 'Auto-closed',
}

function DashboardSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-20 w-full" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-64 lg:col-span-7" />
        <Skeleton className="h-64 lg:col-span-5" />
      </div>
    </SkeletonGroup>
  )
}

export default function StudentDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error, refetch } = useStudentDashboard()
  const meTooMutation = useToggleMeToo()
  const showToast = useToast()
  const [now] = useState(() => new Date())

  const firstName = user?.name?.split(' ')[0] ?? 'Student'
  const todayLabel = formatInTimeZone(now, TIMEZONE, 'EEEE, d MMMM yyyy')

  const handleMeToo = async (issue) => {
    try {
      const result = await meTooMutation.mutateAsync(issue.code)
      showToast(
        result.viewerAffected
          ? `Added "Me too" on ${issue.code}.`
          : `Removed "Me too" from ${issue.code}.`,
      )
    } catch (err) {
      showToast(err?.message ?? 'Could not update "Me too".', { tone: 'error' })
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={todayLabel}
        title={`Good day, ${firstName}`}
        subtitle={
          user?.hostelRoom
            ? `${user.section} · Hostel ${user.hostelRoom}`
            : (user?.section ?? 'Track your complaints and campus updates.')
        }
        actions={
          <Link
            to={ROUTES.STUDENT_REPORT}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
          >
            <FilePlus2 aria-hidden="true" className="size-4" />
            Report an issue
          </Link>
        }
      />

      {isLoading && <DashboardSkeleton />}

      {isError && (
        <Card title="Could not load dashboard">
          <p className="text-sm text-ink-2">
            {error?.message ?? 'Something went wrong while loading your summary.'}
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {data && (
        <>
          <dl className="grid grid-cols-2 divide-y divide-rule border-y border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              ['Open', data.counts.open, 'text-ink'],
              [
                'Needs your action',
                data.counts.needsAction,
                data.counts.needsAction > 0 ? 'text-accent' : 'text-ink',
              ],
              [
                'Overdue',
                data.counts.overdue,
                data.counts.overdue > 0 ? 'text-danger' : 'text-ink',
              ],
              ['Closed this month', data.counts.closedThisMonth, 'text-ink'],
            ].map(([label, value, tone]) => (
              <div key={label} className="px-4 py-4 sm:px-5">
                <dt className="label-caps">{label}</dt>
                <dd className={`mt-1 font-display text-3xl font-semibold ${tone}`}>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="grid gap-8 lg:grid-cols-12">
            <section aria-labelledby="attention-heading" className="lg:col-span-7">
              <div className="flex items-baseline justify-between gap-2 border-b border-rule pb-2">
                <h2 id="attention-heading" className="font-display text-xl font-semibold text-ink">
                  Needs your attention
                </h2>
                <Link
                  to={ROUTES.STUDENT_COMPLAINTS}
                  className="text-sm text-accent hover:underline"
                >
                  View all
                </Link>
              </div>

              {data.attention.length === 0 ? (
                <div className="mt-4">
                  <EmptyState title="Nothing urgent right now">
                    All of your active complaints are on track.
                  </EmptyState>
                </div>
              ) : (
                <ul className="divide-y divide-rule border-b border-rule">
                  {data.attention.map(({ issue, reason }) => (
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

            <section aria-labelledby="activity-heading" className="lg:col-span-5">
              <h2
                id="activity-heading"
                className="border-b border-rule pb-2 font-display text-xl font-semibold text-ink"
              >
                Recent activity
              </h2>
              {data.recentActivity.length === 0 ? (
                <p className="mt-4 text-sm text-ink-2">No recent updates on your complaints yet.</p>
              ) : (
                <ol className="divide-y divide-rule border-b border-rule">
                  {data.recentActivity.map((event) => {
                    const label =
                      event.type === EVENT_TYPE.STATUS_CHANGED && event.toStatus
                        ? STATUS_LABEL[event.toStatus]
                        : (EVENT_LABEL[event.type] ?? event.type)
                    return (
                      <li key={event.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <Link
                            to={studentComplaintPath(event.issueCode)}
                            className="font-mono text-xs text-accent hover:underline"
                          >
                            {event.issueCode}
                          </Link>
                          <Timestamp iso={event.createdAt} now={now} />
                        </div>
                        <p className="mt-0.5 text-sm font-medium text-ink">{label}</p>
                        {event.note && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-ink-2">{event.note}</p>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>
          </div>

          <section aria-labelledby="campus-heading">
            <div className="flex items-baseline justify-between gap-2 border-b border-rule pb-2">
              <h2 id="campus-heading" className="font-display text-xl font-semibold text-ink">
                Around campus
              </h2>
              <span className="text-xs text-ink-2">Reporter identities are hidden for privacy</span>
            </div>

            {data.aroundCampus.length === 0 ? (
              <p className="mt-4 text-sm text-ink-2">No open public issues in your usual blocks.</p>
            ) : (
              <ul className="divide-y divide-rule border-b border-rule">
                {data.aroundCampus.map((issue) => (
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
                      <p className="text-sm text-ink-2">
                        {issue.location.label} · Reported by a student
                      </p>
                    </div>
                    <Button
                      variant={issue.viewerAffected ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => handleMeToo(issue)}
                      disabled={meTooMutation.isPending}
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
        </>
      )}
    </div>
  )
}
