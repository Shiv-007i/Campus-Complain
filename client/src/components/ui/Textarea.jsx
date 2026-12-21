import { clsx } from 'clsx'
import { useId } from 'react'
import { CONTROL_CLASSES } from '@/components/ui/controlClasses.js'

// Screen readers hear the count only near the limit, not on every keystroke.
const ANNOUNCE_WHEN_LEFT = 20

/**
 * A textarea with a character counter when `maxLength` is set (README §7.1).
 * Works controlled (`value` + `onChange`) or uncontrolled (react-hook-form's
 * register); pass `count` to show the counter for an uncontrolled field.
 */
export default function Textarea({
  className,
  value,
  count = value?.length,
  maxLength,
  rows = 4,
  'aria-describedby': describedBy,
  ...props
}) {
  const counterId = useId()
  const showCounter = maxLength && count !== undefined
  const left = showCounter ? maxLength - count : null
  return (
    <div className="flex flex-col gap-1">
      <textarea
        rows={rows}
        value={value}
        maxLength={maxLength}
        aria-describedby={
          [describedBy, showCounter && counterId].filter(Boolean).join(' ') || undefined
        }
        className={clsx(CONTROL_CLASSES, 'py-2 leading-normal', className)}
        {...props}
      />
      {showCounter && (
        <>
          <p id={counterId} className="self-end font-mono text-xs text-ink-2">
            {count} / {maxLength}
          </p>
          <p aria-live="polite" className="sr-only">
            {left <= ANNOUNCE_WHEN_LEFT ? `${left} characters left` : ''}
          </p>
        </>
      )}
    </div>
  )
}
