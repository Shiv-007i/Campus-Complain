import Button from '@/components/ui/Button.jsx'
import SearchField from '@/components/ui/SearchField.jsx'
import Select from '@/components/ui/Select.jsx'
import { PRIORITIES, PRIORITY_LABEL } from '@/domain/constants.js'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Soonest deadline' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

/** Coordinator queue filter bar: search, block, priority and sort, all from the URL. */
export default function QueueFilters({ values, locations, total, onChange }) {
  const { q, blockId, priority, sort } = values
  return (
    <div className="grid gap-3 rounded-md border border-rule bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5">
      <SearchField
        id="queue-search"
        label="Search by title, room or code"
        className="sm:col-span-2 lg:col-span-2"
        value={q}
        onChange={(event) => onChange({ q: event.target.value })}
        placeholder="Search title, room or CF-2026-..."
      />
      <div>
        <label htmlFor="queue-block" className="sr-only">
          Block
        </label>
        <Select
          id="queue-block"
          value={blockId}
          placeholder="All blocks"
          options={locations.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
          onChange={(event) => onChange({ blockId: event.target.value })}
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
          onChange={(event) => onChange({ priority: event.target.value })}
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
          onChange={(event) => onChange({ sort: event.target.value })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        {(blockId || priority || q) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange({ blockId: '', priority: '', q: '' })}
          >
            Clear filters
          </Button>
        )}
        <span className="ml-auto font-mono text-xs text-ink-2">
          {total} {total === 1 ? 'issue' : 'issues'}
        </span>
      </div>
    </div>
  )
}
