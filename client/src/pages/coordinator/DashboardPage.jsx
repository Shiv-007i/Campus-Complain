import { ArrowRight, Flag, ListFilter } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES, coordinatorIssuePath } from '@/app/routes.js'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useCoordinatorDashboard } from '@/hooks/useDashboard.js'

const STAFF_COLUMNS = [
  { key: 'identifier', header: 'ID', className: 'font-mono whitespace-nowrap' },
  { key: 'name', header: 'Staff member' },
  { key: 'trade', header: 'Trade', className: 'text-ink-2' },
  {
    key: 'openAssignments',
    header: 'Open assignments',
    align: 'right',
    className: 'font-mono',
  },
]

export default function CoordinatorDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error, refetch } = useCoordinatorDashboard()
  const [now] = useState(() => new Date())

  const maxWorkload = Math.max(1, ...(data?.categoryWorkload ?? []).map((c) => c.open))

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={user?.identifier ?? 'Coordinator desk'}
        title="Coordinator dashboard"
        subtitle="Monitor escalations, verification deadlines, category workload and staff assignments."
        actions={
          <Link
            to={ROUTES.COORDINATOR_ISSUES}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
          >
            <ListFilter aria-hidden="true" className="size-4" />
            Open issue queue
          </Link>
        }
      />

      {isLoading && (
        <SkeletonGroup className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </SkeletonGroup>
      )}

      {isError && (
        <Card title="Could not load coordinator dashboard">
          <p className="text-sm text-ink-2">{error?.message ?? 'Please try again.'}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {data && (
        <>
          <dl className="grid grid-cols-2 divide-y divide-rule border-y border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-4 sm:px-5">
              <dt className="label-caps">Awaiting verification</dt>
              <dd className="mt-1 font-display text-3xl font-semibold text-ink">
                {data.counts.awaitingVerification}
              </dd>
              {data.counts.verificationOverdue > 0 && (
                <dd className="mt-0.5 text-xs font-medium text-danger">
                  {data.counts.verificationOverdue} past 24 h
                </dd>
              )}
            </div>
            <div className="px-4 py-4 sm:px-5">
              <dt className="label-caps">Overdue</dt>
              <dd
                className={`mt-1 font-display text-3xl font-semibold ${
                  data.counts.overdue > 0 ? 'text-danger' : 'text-ink'
                }`}
              >
                {data.counts.overdue}
              </dd>
            </div>
            <div className="px-4 py-4 sm:px-5">
              <dt className="label-caps">Escalated (unacked)</dt>
              <dd
                className={`mt-1 font-display text-3xl font-semibold ${
                  data.counts.escalatedUnacked > 0 ? 'text-danger' : 'text-ink'
                }`}
              >
                {data.counts.escalatedUnacked}
              </dd>
            </div>
            <div className="px-4 py-4 sm:px-5">
              <dt className="label-caps">Resolved today</dt>
              <dd className="mt-1 font-display text-3xl font-semibold text-ink">
                {data.counts.resolvedToday}
              </dd>
            </div>
          </dl>

          <section aria-labelledby="escalated-heading">
            <div className="flex items-baseline justify-between gap-2 border-b border-rule pb-2">
              <h2 id="escalated-heading" className="font-display text-xl font-semibold text-ink">
                Escalated issues
              </h2>
              <Link
                to={`${ROUTES.COORDINATOR_ISSUES}?tab=escalated`}
                className="text-sm text-accent hover:underline"
              >
                View escalated queue
              </Link>
            </div>

            {data.escalated.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No unacknowledged escalations"
                  description="All escalations in your categories have been acknowledged."
                />
              </div>
            ) : (
              <ul className="divide-y divide-rule border-b border-rule">
                {data.escalated.map((issue) => (
                  <li
                    key={issue.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-sm border border-danger bg-surface px-1.5 py-0.5 font-mono text-xs font-semibold text-danger">
                          <Flag aria-hidden="true" className="size-3" />L{issue.escalationLevel}
                        </span>
                        <span className="font-mono text-xs text-ink-2">{issue.code}</span>
                        <StatusBadge status={issue.status} />
                        {issue.priority && <PriorityMark priority={issue.priority} />}
                        <DeadlineMeter issue={issue} now={now} />
                      </div>
                      <Link
                        to={coordinatorIssuePath(issue.code)}
                        className="mt-1 block font-medium text-ink underline-offset-4 hover:text-accent hover:underline"
                      >
                        {issue.title}
                      </Link>
                      <p className="text-sm text-ink-2">{issue.location.label}</p>
                    </div>
                    <Link
                      to={coordinatorIssuePath(issue.code)}
                      className="inline-flex min-h-11 items-center gap-1 text-sm text-accent hover:underline"
                    >
                      Review
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-8 lg:grid-cols-12">
            <section aria-labelledby="workload-heading" className="lg:col-span-5">
              <h2
                id="workload-heading"
                className="border-b border-rule pb-2 font-display text-xl font-semibold text-ink"
              >
                Workload by category
              </h2>
              <ul className="mt-4 flex flex-col gap-4">
                {data.categoryWorkload.map((row) => {
                  const pct = Math.round((row.open / maxWorkload) * 100)
                  return (
                    <li key={row.categoryId} className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-medium text-ink">{row.name}</span>
                        <span className="font-mono text-xs text-ink-2">
                          {row.open} open
                          {row.overdue > 0 ? ` · ${row.overdue} overdue` : ''}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-sm bg-surface-2">
                        <div
                          className={`h-full rounded-sm ${row.overdue > 0 ? 'bg-danger' : 'bg-accent'}`}
                          style={{ width: `${row.open > 0 ? Math.max(4, pct) : 0}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section aria-labelledby="staff-heading" className="lg:col-span-7">
              <h2
                id="staff-heading"
                className="mb-4 border-b border-rule pb-2 font-display text-xl font-semibold text-ink"
              >
                Staff load
              </h2>
              <Table
                caption="Open assignments per maintenance staff member"
                columns={STAFF_COLUMNS}
                rows={data.staffLoad}
                rowKey={(row) => row.id}
                minWidth="min-w-[28rem]"
              />
            </section>
          </div>
        </>
      )}
    </div>
  )
}
