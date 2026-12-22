import { clsx } from 'clsx'
import { useId, useRef } from 'react'
import { useSlidingMarker } from '@/hooks/useSlidingMarker.js'

// Keys that move between tabs (WAI-ARIA tabs pattern), as an index offset or an end.
const KEY_MOVES = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' }

/**
 * Accessible tabs (README §14.6, §14.8). Only the selected tab is in the Tab
 * order; arrow keys, Home and End move between tabs and select them. The
 * caller owns `value` (often from the URL query string, §13), and `children`
 * is the panel for the selected tab.
 *
 *   <Tabs label="Complaints" tabs={[{ value: 'open', label: 'Open', count: 3 }]}
 *         value={tab} onChange={setTab}>…list…</Tabs>
 */
export default function Tabs({ label, tabs, value, onChange, children }) {
  const baseId = useId()
  const refs = useRef([])
  const rowRef = useSlidingMarker(value)
  const tabId = (tabValue) => `${baseId}-tab-${tabValue}`
  const panelId = `${baseId}-panel`

  const onKeyDown = (event, index) => {
    const move = KEY_MOVES[event.key]
    if (move === undefined) return
    event.preventDefault()
    const last = tabs.length - 1
    const next =
      move === 'first' ? 0 : move === 'last' ? last : (index + move + tabs.length) % tabs.length
    refs.current[next]?.focus()
    onChange(tabs[next].value)
  }

  return (
    <div>
      <div
        ref={rowRef}
        role="tablist"
        aria-label={label}
        className="relative flex w-fit max-w-full overflow-x-auto rounded-full bg-surface-2 p-1"
      >
        <span
          aria-hidden="true"
          className="slide-marker inset-y-1 rounded-full bg-surface shadow-card"
        />
        {tabs.map((tab, index) => {
          const selected = tab.value === value
          return (
            <button
              key={tab.value}
              ref={(node) => {
                refs.current[index] = node
              }}
              type="button"
              role="tab"
              id={tabId(tab.value)}
              aria-selected={selected}
              data-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={clsx(
                'relative flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-base font-medium',
                'transition-colors duration-200 focus-visible:-outline-offset-2',
                selected ? 'text-accent' : 'text-ink-2 hover:text-ink',
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="font-mono text-xs text-ink-2">{tab.count}</span>
              )}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={tabId(value)} className="pt-5">
        {children}
      </div>
    </div>
  )
}
