import Reveal from '@/components/motion/Reveal.jsx'
import { ListFilter } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useCoordinatorDashboard } from '@/hooks/useDashboard.js'
import CoordinatorCounts from '@/pages/coordinator/dashboard/CoordinatorCounts.jsx'
import EscalatedList from '@/pages/coordinator/dashboard/EscalatedList.jsx'
import WorkloadBars from '@/pages/coordinator/dashboard/WorkloadBars.jsx'

const STAFF_COLUMNS = [
  { key: 'identifier', header: 'ID', className: 'font-mono whitespace-nowrap' },
  { key: 'name', header: 'Staff member' },
  { key: 'trade', header: 'Trade', className: 'text-ink-2' },
  { key: 'openAssignments', header: 'Open assignments', align: 'right', className: 'font-mono' },
]

/** Coordinator home (README §13.1): counts, escalations, category workload, staff load. */
export default function CoordinatorDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error, refetch } = useCoordinatorDashboard()
  const [now] = useState(() => new Date())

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
        <Reveal className="flex flex-col gap-8">
          <CoordinatorCounts counts={data.counts} />
          <EscalatedList issues={data.escalated} now={now} />

          <div className="grid gap-8 lg:grid-cols-12">
            {/* min-w-0: a grid item otherwise grows to fit the staff table's minimum
                width and pushes the whole page wider than a phone screen. */}
            <section aria-labelledby="workload-heading" className="min-w-0 lg:col-span-5">
              <h2
                id="workload-heading"
                className="border-b border-rule pb-2 font-display text-xl font-semibold text-ink"
              >
                Workload by category
              </h2>
              <WorkloadBars rows={data.categoryWorkload} />
            </section>

            <section aria-labelledby="staff-heading" className="min-w-0 lg:col-span-7">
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
        </Reveal>
      )}
    </div>
  )
}
