import { ListFilter } from 'lucide-react'
import { useState } from 'react'
import { ROUTES } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import Figures from '@/components/ui/Figures.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import { ISSUE_STATUS as S } from '@/domain/constants.js'
import { isForAdmin } from '@/domain/escalation.js'
import { useAdminCategories } from '@/hooks/useAdmin.js'
import { useAnalytics } from '@/hooks/useAnalytics.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useCoordinatorDashboard } from '@/hooks/useDashboard.js'
import { useIssues } from '@/hooks/useIssues.js'
import DesksPanel from '@/pages/admin/overview/DesksPanel.jsx'
import QuickLinks from '@/pages/admin/overview/QuickLinks.jsx'
import HomeSkeleton from '@/pages/coordinator/dashboard/HomeSkeleton.jsx'
import IssuePanel from '@/pages/coordinator/dashboard/IssuePanel.jsx'
import PanelError from '@/pages/coordinator/dashboard/PanelError.jsx'
import PlacesChart from '@/pages/shared/analytics/PlacesChart.jsx'
import { formatHours } from '@/utils/formatHours.js'

const DAYS = '30'
const NONE = '—'

function CampusFigures({ analytics }) {
  const { openNow, overdueNow, current } = analytics
  const period = `Last ${DAYS} days`
  return (
    <Figures
      items={[
        { label: 'Open now', value: openNow },
        { label: 'Overdue', value: overdueNow, tone: 'alert' },
        {
          label: 'Fixed on time',
          text: current.onTimeRate === null ? NONE : `${Math.round(current.onTimeRate * 100)}%`,
          note: period,
        },
        { label: 'Average time to fix', text: formatHours(current.averageHours), note: period },
      ]}
    />
  )
}

/** Applications and requests without an answer yet (D-028). */
const waitsForAdmin = (issue) => issue.escalations.some((e) => isForAdmin(e) && !e.ackAt)

/** Admin home: is the system working, and which desk is falling behind? */
export default function OverviewPage() {
  const { user } = useAuth()
  const [now] = useState(() => new Date())
  const analytics = useAnalytics(DAYS)
  const dashboard = useCoordinatorDashboard()
  const categories = useAdminCategories()
  const reported = useIssues({
    scope: 'queue',
    status: S.REPORTED,
    sort: 'oldest',
    pageSize: 100,
  })
  const loading = [analytics, dashboard, categories, reported].some((query) => query.isLoading)
  const desksFailed = [dashboard, categories, reported].find((query) => !query.data)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={`${user.identifier} · All categories`}
        title="Campus overview"
        subtitle="How well problems are being fixed, and where coordinators need help."
        actions={
          <ButtonLink to={ROUTES.ADMIN_ISSUES} variant="secondary" Icon={ListFilter}>
            All issues
          </ButtonLink>
        }
      />

      {loading ? (
        <HomeSkeleton />
      ) : (
        <Reveal className="flex flex-col gap-6">
          {analytics.data ? (
            <CampusFigures analytics={analytics.data} />
          ) : (
            <PanelError title="Could not load the campus figures" query={analytics} />
          )}

          {dashboard.data && (
            <IssuePanel
              id="escalated-heading"
              title="Waiting for your answer"
              issues={dashboard.data.escalated.filter(waitsForAdmin)}
              action="Answer"
              empty="Nobody needs you right now. Students and coordinators reach you only when they are stuck."
              now={now}
            />
          )}

          <div className="grid items-start gap-6 lg:grid-cols-12">
            {desksFailed ? (
              <div className="min-w-0 lg:col-span-7">
                <PanelError
                  title="Could not load the escalations and coordinator desks"
                  query={desksFailed}
                />
              </div>
            ) : (
              <DesksPanel
                categories={categories.data}
                workload={dashboard.data.categoryWorkload}
                reported={reported.data}
              />
            )}
            {analytics.data && (
              <section
                aria-labelledby="places-heading"
                className="panel min-w-0 p-5 sm:p-6 lg:col-span-5"
              >
                <SectionHead id="places-heading" title="Busiest places">
                  <span className="text-sm text-ink-2">Reports, last {DAYS} days</span>
                </SectionHead>
                <PlacesChart rows={analytics.data.blocks.slice(0, 6)} label="Reports by block" />
              </section>
            )}
          </div>

          <QuickLinks days={DAYS} />
        </Reveal>
      )}
    </div>
  )
}
