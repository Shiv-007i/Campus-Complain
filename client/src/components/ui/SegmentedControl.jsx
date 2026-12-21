import { clsx } from 'clsx'
import { useId } from 'react'

/**
 * One choice from a few options, e.g. urgency (README §7.1).
 * Built from real radio inputs in a fieldset, so arrow keys and screen readers work.
 * `options` is [{ value, label }].
 */
export default function SegmentedControl({ legend, name, options, value, onChange, hint }) {
  const hintId = useId()
  return (
    <fieldset className="flex flex-col gap-1.5" aria-describedby={hint ? hintId : undefined}>
      <legend className="mb-1.5 text-sm font-medium text-ink">{legend}</legend>
      <div className="inline-flex w-full divide-x divide-rule-strong rounded-sm border border-rule-strong bg-surface sm:w-auto">
        {options.map((option) => (
          <label
            key={option.value}
            className={clsx(
              'flex min-h-11 flex-1 cursor-pointer items-center justify-center px-4 text-sm',
              'has-checked:bg-accent has-checked:font-medium has-checked:text-accent-ink',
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
