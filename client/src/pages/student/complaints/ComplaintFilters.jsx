import Button from '@/components/ui/Button.jsx'
import SearchField from '@/components/ui/SearchField.jsx'
import Select from '@/components/ui/Select.jsx'
import { STATUS_LABEL } from '@/domain/constants.js'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'deadline', label: 'Soonest deadline' },
  { value: 'priority', label: 'Highest priority' },
]

/**
 * My complaints filter bar (README §13.1): search, category, block, sort and an
 * optional exact status. Values come from the URL; every change goes back to it.
 */
export default function ComplaintFilters({
  values,
  statuses,
  categories,
  locations,
  total,
  onChange,
}) {
  const { q, categoryId, blockId, sort, status } = values
  const filtered = Boolean(categoryId || blockId || status || q)
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-6">
      <SearchField
        id="search-complaints"
        label="Search by title or code"
        className="col-span-2"
        value={q}
        onChange={(event) => onChange({ q: event.target.value })}
        placeholder="Search title or CF-2026-..."
      />
      <div>
        <label htmlFor="filter-category" className="sr-only">
          Category
        </label>
        <Select
          id="filter-category"
          value={categoryId}
          placeholder="All categories"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
          onChange={(event) => onChange({ categoryId: event.target.value })}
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
          onChange={(event) => onChange({ blockId: event.target.value })}
        />
      </div>
      <div>
        <label htmlFor="filter-status" className="sr-only">
          Specific status
        </label>
        <Select
          id="filter-status"
          value={status}
          placeholder="Any status"
          options={statuses.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
          onChange={(event) => onChange({ status: event.target.value })}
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
          onChange={(event) => onChange({ sort: event.target.value })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 col-span-2 xl:col-span-6">
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange({ categoryId: '', blockId: '', status: '', q: '' })}
          >
            Clear filters
          </Button>
        )}
        <span className="ml-auto font-mono text-xs text-ink-2">
          {total} {total === 1 ? 'complaint' : 'complaints'}
        </span>
      </div>
    </div>
  )
}
