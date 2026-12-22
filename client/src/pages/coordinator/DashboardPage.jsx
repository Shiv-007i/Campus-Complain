import { ListFilter } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import Figures from '@/components/ui/Figures.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import Table from '@/components/ui/Table.jsx'
import { ISSUE_STATUS as S } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useCoordinatorDashboard } from '@/hooks/useDashboard.js'
import { useIssues } from '@/hooks/useIssues.js'
import { useCategories } from '@/hooks/useMeta.js'
import HomeSkeleton from '@/pages/coordinator/dashboard/HomeSkeleton.jsx'
import IssuePanel from '@/pages/coordinator/dashboard/IssuePanel.jsx'
import PanelError from '@/pages/coordinator/dashboard/PanelError.jsx'
import { useNow } from '@/hooks/useNow.js'
import WorkloadBars from '@/pages/coordinator/dashboard/WorkloadBars.jsx'

const SHORT_LIST = 4

const STAFF_COLUMNS = [
  { key: 'name', header: 'Staff member', className: 'font-medium' },
  { key: 'identifier', header: 'ID', secondary: true, className: 'font-mono whitespace-nowrap' },
  { key: 'trade', header: 'Trade' },
  { key: 'openAssignments', header: 'Open work', align: 'right', className: 'font-mono' },
]

function DeskFigures({ counts }) {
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
        { label: 'New escalations', value: counts.escalatedUnacked, tone: 'alert' },
        { label: 'Resolved today', value: counts.resolvedToday },
      ]}
    />
  )
}

function QueueLink({ tab, children }) {
  return (
    <Link
      to={`${ROUTES.COORDINATOR_ISSUES}?tab=${tab}`}
      className="-my-3 inline-flex min-h-11 items-center text-sm text-accent hover:underline"
    >
      {children}
    </Link>
  )
}

/** Who is free to take the next job, among the trades of this desk. */
function StaffLoad({ staff }) {
  return (
    <section aria-labelledby="staff-heading" className="panel min-w-0 p-5 sm:p-6">
      <SectionHead id="staff-heading" title="Staff load" />
      {staff.length === 0 ? (
        <p className="text-ink-2">No maintenance staff cover your categories yet.</p>
      ) : (
        <Table
          caption="Open work per maintenance staff member"
          framed={false}
          columns={STAFF_COLUMNS}
          rows={staff}
          rowKey={(row) => row.id}
          minWidth="sm:min-w-[26rem]"
        />
      )}
    </section>
  )
}

/** Coordinator home (README §13.1): a triage desk for their own categories. */
export default function CoordinatorDashboardPage() {
  const { user } = useAuth()
  const now = useNow()
  const dashboard = useCoordinatorDashboard()
  const { data: categories = [] } = useCategories()
  const toVerify = useIssues({
    scope: 'queue',
    status: S.REPORTED,
    sort: 'oldest',
    pageSize: SHORT_LIST,
  })
  const toAssign = useIssues({
    scope: 'queue',
    status: S.VERIFIED,
    sort: 'deadline',
    pageSize: SHORT_LIST,
  })
  const loading = [dashboard, toVerify, toAssign].some((query) => query.isLoading)
  const desk = categories.filter((c) => user.categoryIds.includes(c.id)).map((c) => c.name)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={[user.identifier, desk.join(', ')].filter(Boolean).join(' · ')}
        title={`${user.name}’s desk`}
        subtitle="Answer escalations first, then verify new reports and assign the work."
        actions={
          <ButtonLink to={ROUTES.COORDINATOR_ISSUES} Icon={ListFilter}>
            Open issue queue
          </ButtonLink>
        }
      />

      {loading ? (
        <HomeSkeleton />
      ) : (
        <Reveal className="flex flex-col gap-6">
          {dashboard.data ? (
            <DeskFigures counts={dashboard.data.counts} />
          ) : (
            <PanelError title="Could not load your figures and escalations" query={dashboard} />
          )}
          {dashboard.data && (
            <IssuePanel
              id="escalated-heading"
              title="Escalated issues"
              issues={dashboard.data.escalated}
              action="Review"
              empty="Every escalation has been answered."
              now={now}
            >
              <QueueLink tab="escalated">View escalated queue</QueueLink>
            </IssuePanel>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-2">
            {toVerify.data ? (
              <IssuePanel
                id="verify-heading"
                title="Verify next"
                issues={toVerify.data.data}
                action="Review"
                empty="No new reports are waiting for you."
                now={now}
              >
                {toVerify.data.meta.total > 0 && (
                  <QueueLink tab="verify">View all {toVerify.data.meta.total}</QueueLink>
                )}
              </IssuePanel>
            ) : (
              <PanelError title="Could not load new reports" query={toVerify} />
            )}
            <div className="flex min-w-0 flex-col gap-6">
              {toAssign.data ? (
                <IssuePanel
                  id="assign-heading"
                  title="Ready to assign"
                  issues={toAssign.data.data}
                  action="Assign"
                  empty="Every verified issue has someone working on it."
                  now={now}
                >
                  {toAssign.data.meta.total > SHORT_LIST && (
                    <span className="text-sm text-ink-2">
                      The {SHORT_LIST} most urgent of {toAssign.data.meta.total}
                    </span>
                  )}
                </IssuePanel>
              ) : (
                <PanelError title="Could not load verified issues" query={toAssign} />
              )}
              {dashboard.data && <StaffLoad staff={dashboard.data.staffLoad} />}
            </div>
          </div>

          {dashboard.data?.categoryWorkload.length > 1 && (
            <section aria-labelledby="workload-heading" className="panel p-5 sm:p-6">
              <SectionHead id="workload-heading" title="Workload by category" />
              <WorkloadBars rows={dashboard.data.categoryWorkload} />
            </section>
          )}
        </Reveal>
      )}
    </div>
  )
}
