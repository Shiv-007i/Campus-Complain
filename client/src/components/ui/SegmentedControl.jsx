import { clsx } from 'clsx'
import { useId } from 'react'
import { useSlidingMarker } from '@/hooks/useSlidingMarker.js'

/**
 * One choice from a few options, e.g. urgency (README §7.1).
 * Built from real radio inputs in a fieldset, so arrow keys and screen readers work.
 * `options` is [{ value, label }].
 */
export default function SegmentedControl({ legend, name, options, value, onChange, hint }) {
  const hintId = useId()
  const rowRef = useSlidingMarker(value)
  return (
    <fieldset className="flex flex-col gap-1.5" aria-describedby={hint ? hintId : undefined}>
      <legend className="mb-1.5 text-sm font-medium text-ink">{legend}</legend>
      <div
        ref={rowRef}
        className="relative inline-flex w-full rounded-sm border border-rule-strong bg-surface p-1 sm:w-auto"
      >
        <span aria-hidden="true" className="slide-marker inset-y-1 rounded-xs bg-accent" />
        {options.map((option) => (
          <label
            key={option.value}
            data-selected={value === option.value}
            className={clsx(
              'relative flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-xs px-2 text-sm sm:px-4',
              'font-medium transition-colors duration-200 has-checked:text-accent-ink',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {/* Always mounted as a live region, so a hint that appears on selection is announced. */}
      <p id={hintId} role="status" className="text-sm text-ink-2 empty:hidden">
        {hint}
      </p>
    </fieldset>
  )
}
