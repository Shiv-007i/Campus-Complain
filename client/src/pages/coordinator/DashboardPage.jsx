import Reveal from '@/components/motion/Reveal.jsx'
import { ListFilter } from 'lucide-react'
import { useState } from 'react'
import { ISSUES_PATH } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import Figures from '@/components/ui/Figures.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import { ROLE } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useCoordinatorDashboard } from '@/hooks/useDashboard.js'
import EscalatedList from '@/pages/coordinator/dashboard/EscalatedList.jsx'
import WorkloadBars from '@/pages/coordinator/dashboard/WorkloadBars.jsx'

const STAFF_COLUMNS = [
  { key: 'identifier', header: 'ID', className: 'font-mono whitespace-nowrap' },
  { key: 'name', header: 'Staff member' },
  { key: 'trade', header: 'Trade', className: 'text-ink-2' },
  { key: 'openAssignments', header: 'Open assignments', align: 'right', className: 'font-mono' },
]

function CoordinatorFigures({ counts }) {
  const late = counts.verificationOverdue
  return (
    <Figures
      items={[
        {
          label: 'Awaiting verification',
          value: counts.awaitingVerification,
          note: late > 0 ? `${late} past 24 h` : null,
          noteTone: 'font-medium text-danger',
        },
        { label: 'Overdue', value: counts.overdue, tone: 'alert' },
        { label: 'Escalated, not acknowledged', value: counts.escalatedUnacked, tone: 'alert' },
        { label: 'Resolved today', value: counts.resolvedToday },
      ]}
    />
  )
}

/** Coordinator and admin home (README §13.1): the admin sees every category. */
export default function CoordinatorDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error, refetch } = useCoordinatorDashboard()
  const isAdmin = user.role === ROLE.ADMIN
  const [now] = useState(() => new Date())

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={user.identifier}
        title={isAdmin ? 'Campus overview' : 'Coordinator dashboard'}
        subtitle="What is waiting, what is late and who is busy."
        actions={
          <ButtonLink to={ISSUES_PATH[user.role]} Icon={ListFilter}>
            Open issue queue
          </ButtonLink>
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
        <LoadError title="Could not load the dashboard" error={error} onRetry={refetch} />
      )}

      {data && (
        <Reveal className="flex flex-col gap-10">
          <CoordinatorFigures counts={data.counts} />
          <EscalatedList issues={data.escalated} now={now} />

          <div className="grid gap-8 lg:grid-cols-12">
            {/* min-w-0: a grid item otherwise grows to fit the staff table's minimum
                width and pushes the whole page wider than a phone screen. */}
            <section aria-labelledby="workload-heading" className="min-w-0 lg:col-span-5">
              <SectionHead id="workload-heading" title="Workload by category" />
              <WorkloadBars rows={data.categoryWorkload} />
            </section>

            <section aria-labelledby="staff-heading" className="min-w-0 lg:col-span-7">
              <SectionHead id="staff-heading" title="Staff load" />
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
