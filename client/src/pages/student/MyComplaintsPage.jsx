import { FilePlus2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import IssueList from '@/components/issue/IssueList.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Pagination from '@/components/ui/Pagination.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { ISSUE_STATUS as S, STATUSES, TERMINAL_STATUSES } from '@/domain/constants.js'
import { useIssues } from '@/hooks/useIssues.js'
import { useCategories, useLocations } from '@/hooks/useMeta.js'
import { useUrlFilters } from '@/hooks/useUrlFilters.js'
import ComplaintFilters from '@/pages/student/complaints/ComplaintFilters.jsx'

const PAGE_SIZE = 20
const OPEN_STATUSES = [S.REPORTED, S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS, S.RESOLVED]
// Tabs from README §13.1; "Closed" covers every terminal status.
const TAB_STATUS_PARAM = {
  open: OPEN_STATUSES.join(','),
  action: S.RESOLVED,
  closed: TERMINAL_STATUSES.join(','),
  all: '',
}
const TABS = [
  { value: 'open', label: 'Open' },
  { value: 'action', label: 'Needs action' },
  { value: 'closed', label: 'Closed' },
  { value: 'all', label: 'All' },
]

function ReportLink() {
  return (
    <Link
      to={ROUTES.STUDENT_REPORT}
      className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
    >
      <FilePlus2 aria-hidden="true" className="size-4" />
      Report an issue
    </Link>
  )
}

/** The student's own complaints, filtered from the URL (README §13.1). */
export default function MyComplaintsPage() {
  const { params: url, page, update } = useUrlFilters()
  const [now] = useState(() => new Date())
  const { data: categories = [] } = useCategories()
  const { data: locations = [] } = useLocations()

  const tab = TAB_STATUS_PARAM[url.get('tab')] !== undefined ? url.get('tab') : 'open'
  const values = {
    q: url.get('q') ?? '',
    categoryId: url.get('categoryId') ?? '',
    blockId: url.get('blockId') ?? '',
    sort: url.get('sort') ?? 'newest',
    status: url.get('status') ?? '',
  }

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useIssues({
    scope: 'mine',
    status: values.status || TAB_STATUS_PARAM[tab] || undefined,
    categoryId: values.categoryId || undefined,
    blockId: values.blockId || undefined,
    q: values.q || undefined,
    sort: values.sort,
    page,
    pageSize: PAGE_SIZE,
  })
  const items = response?.data ?? []
  const total = response?.meta?.total ?? 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My complaints"
        subtitle="Filter by status, category, block or search by issue code."
        actions={<ReportLink />}
      />

      <Tabs
        label="Complaint status views"
        tabs={TABS}
        value={tab}
        onChange={(nextTab) => update({ tab: nextTab, status: '' })}
      >
        <div className="flex flex-col gap-4">
          <ComplaintFilters
            values={values}
            statuses={TAB_STATUS_PARAM[tab] ? TAB_STATUS_PARAM[tab].split(',') : STATUSES}
            categories={categories}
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
            <Card title="Could not load complaints">
              <p className="text-sm text-ink-2">{error?.message ?? 'Please try again.'}</p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
                Try again
              </Button>
            </Card>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <EmptyState title="No matching complaints" action={<ReportLink />}>
              Try changing the filters, or report a new issue.
            </EmptyState>
          )}

          {!isLoading && !isError && items.length > 0 && (
            <>
              <IssueList
                issues={items}
                caption="My complaints"
                linkFor={(issue) => studentComplaintPath(issue.code)}
                now={now}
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
