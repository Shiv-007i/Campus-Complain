import { clsx } from 'clsx'
import { useId, useRef } from 'react'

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
      <div role="tablist" aria-label={label} className="flex overflow-x-auto border-b border-rule">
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
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={clsx(
                '-mb-px flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-base',
                selected
                  ? 'border-accent font-semibold text-ink'
                  : 'border-transparent text-ink-2 hover:text-ink',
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
