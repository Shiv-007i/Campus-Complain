import { Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { coordinatorIssuePath } from '@/app/routes.js'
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
import { ISSUE_STATUS as S, PRIORITIES, PRIORITY_LABEL } from '@/domain/constants.js'
import { useIssues } from '@/hooks/useIssues.js'
import { useLocations } from '@/hooks/useMeta.js'

const PAGE_SIZE = 20
const TABS = [
  { value: 'verify', label: 'Awaiting verification' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'escalated', label: 'Escalated' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'all', label: 'All' },
]

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Soonest deadline' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

export default function IssueQueuePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [now] = useState(() => new Date())
  const { data: locations = [] } = useLocations()

  const rawTab = searchParams.get('tab')
  const tab = TABS.some((t) => t.value === rawTab) ? rawTab : 'verify'
  const blockId = searchParams.get('blockId') ?? ''
  const priority = searchParams.get('priority') ?? ''
  const q = searchParams.get('q') ?? ''
  const sort = searchParams.get('sort') ?? 'deadline'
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
    scope: 'queue',
    status:
      tab === 'verify'
        ? S.REPORTED
        : tab === 'assigned'
          ? `${S.ASSIGNED},${S.IN_PROGRESS}`
          : undefined,
    deadline: tab === 'overdue' ? 'overdue' : undefined,
    escalated: tab === 'escalated' ? 'true' : undefined,
    blockId: blockId || undefined,
    priority: priority || undefined,
    q: q || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  }

  const { data: response, isLoading, isError, error, refetch } = useIssues(params)
  const items = (response?.data ?? []).map((issue) => ({
    ...issue,
    reporterName: issue.reporter?.name,
    reporterIdentifier: issue.reporter?.identifier,
  }))
  const total = response?.meta?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Coordinator queue"
        title="Issue queue"
        subtitle="Showing complaints within your assigned categories."
      />

      <Tabs
        label="Queue filter views"
        tabs={TABS}
        value={tab}
        onChange={(nextTab) => updateParam({ tab: nextTab })}
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 rounded-md border border-rule bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2 lg:col-span-2">
              <label htmlFor="queue-search" className="sr-only">
                Search by title or code
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
              />
              <Input
                id="queue-search"
                type="search"
                value={q}
                onChange={(event) => updateParam({ q: event.target.value })}
                placeholder="Search title, room or CF-2026-..."
                className="pl-9"
              />
            </div>

            <div>
              <label htmlFor="queue-block" className="sr-only">
                Block
              </label>
              <Select
                id="queue-block"
                value={blockId}
                placeholder="All blocks"
                options={locations.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
                onChange={(event) => updateParam({ blockId: event.target.value })}
              />
            </div>

            <div>
              <label htmlFor="queue-priority" className="sr-only">
                Priority
              </label>
              <Select
                id="queue-priority"
                value={priority}
                placeholder="All priorities"
                options={PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))}
                onChange={(event) => updateParam({ priority: event.target.value })}
              />
            </div>

            <div>
              <label htmlFor="queue-sort" className="sr-only">
                Sort
              </label>
              <Select
                id="queue-sort"
                value={sort}
                options={SORT_OPTIONS}
                onChange={(event) => updateParam({ sort: event.target.value })}
              />
            </div>

            <div className="flex items-center justify-between sm:col-span-2 lg:col-span-5">
              {(blockId || priority || q) ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateParam({ blockId: '', priority: '', q: '' })}
                >
                  Clear filters
                </Button>
              ) : (
                <span />
              )}
              <span className="font-mono text-xs text-ink-2">
                {total} {total === 1 ? 'issue' : 'issues'}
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
            <Card title="Could not load issue queue">
              <p className="text-sm text-ink-2">{error?.message ?? 'Please try again.'}</p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
                Try again
              </Button>
            </Card>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <EmptyState
              title="No issues in this view"
              description="Try switching tabs or clearing your search filters."
            />
          )}

          {!isLoading && !isError && items.length > 0 && (
            <>
              <div
                role="region"
                aria-label="Issue queue table"
                tabIndex={0}
                className="hidden overflow-x-auto rounded-md border border-rule bg-surface md:block"
              >
                <table className="w-full min-w-[58rem] border-collapse">
                  <caption className="sr-only">Coordinator issue queue</caption>
                  <thead>
                    <tr className="border-b border-rule bg-surface-2">
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Code
                      </th>
                      <th scope="col" className="label-caps px-4 py-2 text-left">
                        Title &amp; reporter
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
                        to={coordinatorIssuePath(issue.code)}
                        now={now}
                        showReporter
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-3 md:hidden">
                {items.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    to={coordinatorIssuePath(issue.code)}
                    now={now}
                    showReporter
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
