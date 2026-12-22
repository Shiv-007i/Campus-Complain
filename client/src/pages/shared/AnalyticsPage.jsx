import { Download } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import Figures from '@/components/ui/Figures.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import { ROLE } from '@/domain/constants.js'
import { useAnalytics } from '@/hooks/useAnalytics.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useUrlFilters } from '@/hooks/useUrlFilters.js'
import PlacesChart from '@/pages/shared/analytics/PlacesChart.jsx'
import TrendChart from '@/pages/shared/analytics/TrendChart.jsx'
import { issuesCsvUrl } from '@/services/api/analytics.js'
import { formatHours } from '@/utils/formatHours.js'

const PERIODS = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '180', label: '180 days' },
]
const NONE = '—'
const percent = (rate) => (rate === null ? NONE : `${Math.round(rate * 100)}%`)

const number = 'font-mono tabular-nums'
const CATEGORY_COLUMNS = [
  { key: 'name', header: 'Category' },
  { key: 'reported', header: 'Reported', align: 'right', className: number },
  { key: 'resolved', header: 'Resolved', align: 'right', className: number },
  {
    key: 'averageHours',
    header: 'Average time to fix',
    secondary: true,
    align: 'right',
    className: number,
    render: (row) => formatHours(row.averageHours),
  },
  {
    key: 'onTimeRate',
    header: 'Fixed on time',
    align: 'right',
    className: number,
    render: (row) => percent(row.onTimeRate),
  },
]

/** The four headline figures, each with the period before it for comparison. */
function Headlines({ current, previous }) {
  const hadReports = previous.reported + previous.resolved > 0
  const before = (text) => (hadReports ? `Period before: ${text}` : null)
  return (
    <Figures
      items={[
        { label: 'Reported', value: current.reported, note: before(previous.reported) },
        { label: 'Resolved', value: current.resolved, note: before(previous.resolved) },
        {
          label: 'Average time to fix',
          text: formatHours(current.averageHours),
          note: before(formatHours(previous.averageHours)),
        },
        {
          label: 'Fixed on time',
          text: percent(current.onTimeRate),
          note: before(percent(previous.onTimeRate)),
        },
      ]}
    />
  )
}

/** Trends, speed and deadlines for the coordinator's categories, or all of them (P4-03, P4-04). */
export default function AnalyticsPage() {
  const { user } = useAuth()
  const { params: url, update } = useUrlFilters()
  const days = PERIODS.some((p) => p.value === url.get('days')) ? url.get('days') : '30'
  const { data, isLoading, isError, error, refetch } = useAnalytics(days)

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={user.role === ROLE.ADMIN ? 'All categories' : 'Your categories'}
        title="Analytics"
        subtitle="How many issues come in, how fast they are fixed, and where they happen."
        actions={
          <ButtonLink href={issuesCsvUrl(days)} variant="secondary" Icon={Download}>
            Download CSV
          </ButtonLink>
        }
      />
      <div className="max-w-md">
        <SegmentedControl
          legend="Period"
          name="period"
          options={PERIODS}
          value={days}
          onChange={(next) => update({ days: next })}
        />
      </div>

      {isLoading && (
        <SkeletonGroup className="flex flex-col gap-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-72 w-full" />
        </SkeletonGroup>
      )}
      {isError && <LoadError title="Could not load analytics" error={error} onRetry={refetch} />}

      {data && (
        <Reveal className="flex flex-col gap-6">
          <Headlines current={data.current} previous={data.previous} />
          <section aria-labelledby="trend-heading" className="panel p-5 sm:p-6">
            <SectionHead id="trend-heading" title="Reported and resolved">
              <span className="text-sm text-ink-2">
                {data.openNow} open now, {data.overdueNow} overdue
              </span>
            </SectionHead>
            <TrendChart points={data.trend} />
          </section>
          <section aria-labelledby="category-heading" className="panel p-5 sm:p-6">
            <SectionHead id="category-heading" title="By category" />
            <Table
              caption="Figures by category"
              framed={false}
              columns={CATEGORY_COLUMNS}
              rows={data.categories}
              rowKey={(row) => row.id}
            />
          </section>
          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="blocks-heading" className="panel min-w-0 p-5 sm:p-6">
              <SectionHead id="blocks-heading" title="By block" />
              <PlacesChart rows={data.blocks} label="Reports by block" />
            </section>
            <section aria-labelledby="rooms-heading" className="panel min-w-0 p-5 sm:p-6">
              <SectionHead id="rooms-heading" title="Rooms with the most reports" />
              <PlacesChart rows={data.rooms} label="Reports by room" />
            </section>
          </div>
        </Reveal>
      )}
    </div>
  )
}
