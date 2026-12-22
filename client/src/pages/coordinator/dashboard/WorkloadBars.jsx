/**
 * Open issues per category as plain CSS bars (README §13.1). Bars are scaled to the busiest category.
 */
export default function WorkloadBars({ rows }) {
  const max = Math.max(1, ...rows.map((row) => row.open))
  return (
    <ul className="mt-1 flex flex-col gap-4">
      {rows.map((row) => {
        const pct = Math.round((row.open / max) * 100)
        return (
          <li key={row.categoryId} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
              <span className="font-medium text-ink">{row.name}</span>
              <span className="font-mono text-xs text-ink-2">
                {row.open} open
                {row.overdue > 0 ? ` · ${row.overdue} overdue` : ''}
              </span>
            </div>
            <div className="h-1.5 w-full bg-surface-2">
              {/* A thin sliver keeps a non-zero category visible next to a busy one. */}
              <div
                className={`h-full ${row.overdue > 0 ? 'bg-danger' : 'bg-accent'}`}
                style={{ width: `${row.open > 0 ? Math.max(4, pct) : 0}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
