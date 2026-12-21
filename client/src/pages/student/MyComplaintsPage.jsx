import { FilePlus2, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Input from '@/components/ui/Input.jsx'
import Select from '@/components/ui/Select.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { ISSUE_STATUS as S, STATUSES, STATUS_LABEL, TERMINAL_STATUSES } from '@/domain/constants.js'
import { useIssues } from '@/hooks/useIssues.js'
import { useCategories, useLocations } from '@/hooks/useMeta.js'

const PAGE_SIZE = 20
const OPEN_STATUSES = [S.REPORTED, S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS, S.RESOLVED]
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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'deadline', label: 'Soonest deadline' },
  { value: 'priority', label: 'Highest priority' },
]

export default function MyComplaintsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [now] = useState(() => new Date())
  const { data: categories = [] } = useCategories()
  const { data: locations = [] } = useLocations()

  const tab = TAB_STATUS_PARAM[searchParams.get('tab')] !== undefined ? searchParams.get('tab') : 'open'
  const categoryId = searchParams.get('categoryId') ?? ''
  const blockId = searchParams.get('blockId') ?? ''
  const statusOverride = searchParams.get('status') ?? ''
  const q = searchParams.get('q') ?? ''
  const sort = searchParams.get('sort') ?? 'newest'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const updateParam = (patch) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, String(value))
      else next.delete(key)
    })
    if (!('page' in patch)) next.delete('page')
    setSearchParams(next, { replace: false })
  }

  const params = {
    scope: 'mine',
    status: statusOverride || TAB_STATUS_PARAM[tab] || undefined,
    categoryId: categoryId || undefined,
    blockId: blockId || undefined,
    q: q || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  }

  const { data: response, isLoading, isError, error, refetch } = useIssues(params)
  const items = response?.data ?? []
  const total = response?.meta?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Student portal"
        title="My complaints"
        subtitle="Filter by status, category, block or search by issue code."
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

      <Tabs
        label="Complaint status views"
        tabs={TABS}
        value={tab}
        onChange={(nextTab) => updateParam({ tab: nextTab, status: '' })}
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 rounded-md border border-rule bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2 lg:col-span-2">
              <label htmlFor="search-complaints" className="sr-only">
                Search by title or code
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
              />
              <Input
                id="search-complaints"
                type="search"
                value={q}
                onChange={(event) => updateParam({ q: event.target.value })}
                placeholder="Search title or CF-2026-..."
                className="pl-9"
              />
            </div>

            <div>
              <label htmlFor="filter-category" className="sr-only">
                Category
              </label>
              <Select
                id="filter-category"
                value={categoryId}
                placeholder="All categories"
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                onChange={(event) => updateParam({ categoryId: event.target.value })}
              />
            </div>

            <div>
              <label htmlFor="filter-block" className="sr-only">
                Block
              </label>
              <Select
                id="filter-block"
                value={blockId}
                placeholder="All blocks"
                options={locations.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
                onChange={(event) => updateParam({ blockId: event.target.value })}
              />
            </div>

            <div>
              <label htmlFor="filter-sort" className="sr-only">
                Sort order
              </label>
              <Select
                id="filter-sort"
                value={sort}
                options={SORT_OPTIONS}
                onChange={(event) => updateParam({ sort: event.target.value })}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
              <div className="w-full sm:w-56">
                <label htmlFor="filter-status" className="sr-only">
                  Specific status
                </label>
                <Select
                  id="filter-status"
                  value={statusOverride}
                  placeholder="Any status in this tab"
                  options={STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
                  onChange={(event) => updateParam({ status: event.target.value })}
                />
              </div>
              {(categoryId || blockId || statusOverride || q) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateParam({ categoryId: '', blockId: '', status: '', q: '' })}
                >
                  Clear filters
                </Button>
              )}
              <span className="ml-auto font-mono text-xs text-ink-2">
                {total} {total === 1 ? 'complaint' : 'complaints'}
              </span>
            </div>
          </div>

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
            <EmptyState
              title="No matching complaints"
              description="Try adjusting your filters or submit a new campus issue report."
              action={
                <Link
                  to={ROUTES.STUDENT_REPORT}
                  className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
                >
                  Report an issue
                </Link>
              }
            />
          )}

          {!isLoading && !isError && items.length > 0 && (
            <>
              {/* Desktop table */}
              <div
                role="region"
                aria-label="My complaints table"
                tabIndex={0}
                className="hidden overflow-x-auto rounded-md border border-rule bg-surface md:block"
              >
                <table className="w-full min-w-[56rem] border-collapse">
                  <caption className="sr-only">My complaints</caption>
                  <thead>
                    <tr className="border-b border-rule bg-surface-2">
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Code
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Title
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Location
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Status
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Priority
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Deadline
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Updated
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {items.map((issue) => (
                      <IssueRow
                        key={issue.id}
                        issue={issue}
                        to={studentComplaintPath(issue.code)}
                        now={now}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="grid gap-3 md:hidden">
                {items.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    to={studentComplaintPath(issue.code)}
                    now={now}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between border-t border-rule pt-4"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParam({ page: page - 1 })}
                  >
                    Previous
                  </Button>
                  <span className="font-mono text-xs text-ink-2">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateParam({ page: page + 1 })}
                  >
                    Next
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </Tabs>
    </div>
  )
}
