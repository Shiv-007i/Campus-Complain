import IssueList from '@/components/issue/IssueList.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Pagination from '@/components/ui/Pagination.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { ISSUE_STATUS as S, ROLE } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useIssuePath } from '@/hooks/useIssuePath.js'
import { useIssues } from '@/hooks/useIssues.js'
import { useLocations } from '@/hooks/useMeta.js'
import { useUrlFilters } from '@/hooks/useUrlFilters.js'
import { useNow } from '@/hooks/useNow.js'
import QueueFilters from '@/pages/coordinator/queue/QueueFilters.jsx'

const PAGE_SIZE = 20

// The five saved views from README §13.1, each as the query it sends.
const TAB_QUERY = {
  verify: { status: S.REPORTED },
  overdue: { deadline: 'overdue' },
  escalated: { escalated: 'true' },
  assigned: { status: `${S.ASSIGNED},${S.IN_PROGRESS}` },
  all: {},
}
const TABS = [
  { value: 'verify', label: 'Awaiting verification' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'all', label: 'All' },
]

/** Coordinator issue queue for their own categories (README §13.1). */
export default function IssueQueuePage() {
  const { user } = useAuth()
  const isAdmin = user.role === ROLE.ADMIN
  const pathFor = useIssuePath()
  const { params: url, page, update } = useUrlFilters()
  const now = useNow()
  const { data: locations = [] } = useLocations()

  const tab = TAB_QUERY[url.get('tab')] ? url.get('tab') : 'verify'
  const values = {
    q: url.get('q') ?? '',
    blockId: url.get('blockId') ?? '',
    // New reports have no priority yet; the coordinator sets it when verifying.
    priority: tab === 'verify' ? '' : (url.get('priority') ?? ''),
    sort: url.get('sort') ?? 'deadline',
  }

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useIssues({
    scope: 'queue',
    ...TAB_QUERY[tab],
    blockId: values.blockId || undefined,
    priority: values.priority || undefined,
    q: values.q || undefined,
    sort: values.sort,
    page,
    pageSize: PAGE_SIZE,
  })
  // Coordinators see the reporter (README §3.1); the row shows name and roll number.
  const items = (response?.data ?? []).map((issue) => ({
    ...issue,
    reporterName: issue.reporter?.name,
    reporterIdentifier: issue.reporter?.identifier,
  }))
  const total = response?.meta?.total ?? 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={isAdmin ? 'All categories' : 'Your categories'}
        title="Issue queue"
        subtitle="Verify new reports, assign the work and answer escalations."
      />

      <Tabs
        label="Queue filter views"
        tabs={TABS}
        value={tab}
        onChange={(nextTab) => update({ tab: nextTab })}
      >
        <div className="flex flex-col gap-4">
          <QueueFilters
            showPriority={tab !== 'verify'}
            values={values}
            locations={locations}
            total={total}
            onChange={update}
          />

          {isLoading && (
            <SkeletonGroup className="flex flex-col gap-3">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-16 w-full" />
              ))}
            </SkeletonGroup>
          )}

          {isError && (
            <Card title="Could not load issue queue">
              <p className="text-sm text-ink-2">{error?.message ?? 'Please try again.'}</p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
                Try again
              </Button>
            </Card>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <EmptyState title="No issues in this view">
              Try another tab, or clear the search and filters.
            </EmptyState>
          )}

          {!isLoading && !isError && items.length > 0 && (
            <>
              <IssueList
                issues={items}
                caption="Coordinator issue queue"
                linkFor={(issue) => pathFor(issue.code)}
                now={now}
                showReporter
              />
              <Pagination
                page={response.meta.page}
                totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
                onChange={(next) => update({ page: next })}
              />
            </>
          )}
        </div>
      </Tabs>
    </div>
  )
}
