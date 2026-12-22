import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import Pagination from '@/components/ui/Pagination.jsx'
import SearchField from '@/components/ui/SearchField.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { ROLE } from '@/domain/constants.js'
import { useUsers } from '@/hooks/useAdmin.js'
import { useUrlFilters } from '@/hooks/useUrlFilters.js'
import AccessDialog from '@/pages/admin/people/AccessDialog.jsx'
import PersonDialog from '@/pages/admin/people/PersonDialog.jsx'

const TABS = [
  { value: ROLE.STUDENT, label: 'Students' },
  { value: ROLE.COORDINATOR, label: 'Coordinators' },
  { value: ROLE.STAFF, label: 'Maintenance staff' },
  { value: ROLE.ADMIN, label: 'Admins' },
]

const categoryNames = (person) => person.categories.map((c) => c.name).join(', ') || 'None'
const number = 'font-mono tabular-nums'

/** The columns that differ between roles. */
const ROLE_COLUMNS = {
  [ROLE.STUDENT]: [
    { key: 'section', header: 'Section', secondary: true },
    {
      key: 'hostelRoom',
      header: 'Hostel room',
      secondary: true,
      render: (p) => p.hostelRoom || 'Day scholar',
    },
    { key: 'reportedCount', header: 'Reports', secondary: true, align: 'right', className: number },
  ],
  [ROLE.COORDINATOR]: [
    { key: 'categories', header: 'Handles', secondary: true, render: categoryNames },
  ],
  [ROLE.STAFF]: [
    { key: 'trade', header: 'Trade', secondary: true },
    { key: 'categories', header: 'Works on', secondary: true, render: categoryNames },
    {
      key: 'openAssignments',
      header: 'Open work',
      secondary: true,
      align: 'right',
      className: number,
    },
  ],
  [ROLE.ADMIN]: [],
}

/** Accounts for every role (P4-02). The tab, search and page live in the URL. */
export default function PeoplePage() {
  const { params: url, page, update } = useUrlFilters()
  const role = ROLE_COLUMNS[url.get('role')] ? url.get('role') : ROLE.STUDENT
  const q = url.get('q') ?? ''
  const { data, isLoading, isError, error, refetch } = useUsers({ role, q: q || undefined, page })
  const [editing, setEditing] = useState(null) // null, 'new' or a person
  const [access, setAccess] = useState(null)

  const people = data?.data ?? []
  const totalPages = Math.max(1, Math.ceil((data?.meta.total ?? 0) / (data?.meta.pageSize ?? 1)))

  const columns = [
    { key: 'identifier', header: 'Login ID', className: 'font-mono whitespace-nowrap' },
    {
      key: 'name',
      header: 'Name',
      render: (p) => (
        <>
          <span className="font-medium">{p.name}</span>
          {!p.active && <span className="ml-2 text-xs text-danger">Switched off</span>}
          <span className="hidden text-xs break-words text-ink-2 sm:block xl:whitespace-nowrap">
            {p.email}
          </span>
        </>
      ),
    },
    ...ROLE_COLUMNS[role],
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'sm:whitespace-nowrap',
      render: (p) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11 sm:-my-2"
            aria-label={`Edit ${p.name}`}
            onClick={() => setEditing(p)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11 sm:-my-2"
            aria-label={`Access for ${p.name}`}
            onClick={() => setAccess(p)}
          >
            Access
          </Button>
        </>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration"
        title="People"
        subtitle="Accounts are created here; nobody can sign up on their own."
        actions={
          <Button onClick={() => setEditing('new')}>
            <UserPlus aria-hidden="true" className="size-4" />
            Add account
          </Button>
        }
      />
      <Tabs
        label="Accounts by role"
        tabs={TABS}
        value={role}
        onChange={(next) => update({ role: next, q: '' })}
      >
        <div className="flex flex-col gap-4">
          <SearchField
            id="search-people"
            label="Search people"
            className="max-w-md"
            value={q}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="Name, login ID or email"
          />
          {isLoading && (
            <SkeletonGroup>
              <Skeleton className="h-96 w-full" />
            </SkeletonGroup>
          )}
          {isError && <LoadError title="Could not load accounts" error={error} onRetry={refetch} />}
          {data && people.length === 0 && (
            <EmptyState title="Nobody found">Check the spelling, or clear the search.</EmptyState>
          )}
          {people.length > 0 && (
            <>
              <Table
                caption="Accounts"
                columns={columns}
                rows={people}
                rowKey={(person) => person.id}
                minWidth="xl:min-w-[46rem]"
              />
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(next) => update({ page: next })}
              />
            </>
          )}
        </div>
      </Tabs>
      <PersonDialog
        open={Boolean(editing)}
        person={editing === 'new' ? null : editing}
        startRole={role}
        onClose={() => setEditing(null)}
      />
      <AccessDialog person={access} onClose={() => setAccess(null)} />
    </div>
  )
}
