import { clsx } from 'clsx'

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' }

/**
 * A dense, real <table> (README §13.1, §14.8) with hairline rows and small-caps
 * headers. When it is wider than the screen it scrolls inside its own frame,
 * which is focusable and labelled so keyboard users can scroll it too (§14.5).
 *
 * columns: [{ key, header, align?, className?, secondary?, render?(row) }]
 *          (a `secondary` column is left out below 1024 px)
 * rows:    plain objects; `rowKey(row)` gives each a stable key.
 * `framed` draws the round box; leave it off inside a panel.
 * The first column is the row header (scope="row") for screen readers.
 */
export default function Table({
  caption,
  columns,
  rows,
  rowKey,
  minWidth = 'lg:min-w-[40rem]',
  framed = true,
}) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={clsx('relative overflow-x-auto', framed ? 'panel' : 'border-t border-rule')}
    >
      <table className={clsx('w-full border-collapse', minWidth)}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-rule-strong">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={clsx(
                  'label-caps px-1.5 py-2.5 sm:px-2 xl:px-3',
                  framed ? 'first:pl-5 last:pr-5' : 'first:pl-0 last:pr-0',
                  ALIGN[column.align ?? 'left'],
                  column.secondary && 'hidden lg:table-cell',
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors duration-200 hover:bg-surface-2/50">
              {columns.map((column, index) => {
                const Cell = index === 0 ? 'th' : 'td'
                return (
                  <Cell
                    key={column.key}
                    scope={index === 0 ? 'row' : undefined}
                    className={clsx(
                      'px-1.5 py-3 sm:px-2 xl:px-3 align-top text-sm font-normal text-ink',
                      framed ? 'first:pl-5 last:pr-5' : 'first:pl-0 last:pr-0',
                      ALIGN[column.align ?? 'left'],
                      column.className,
                      column.secondary && 'hidden lg:table-cell',
                    )}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </Cell>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
