import { clsx } from 'clsx'
import { PRIORITIES, PRIORITY, PRIORITY_LABEL } from '@/domain/constants.js'

/**
 * Four ticks (▮▮▯▯) with the label beside them (README §14.2).
 * Low fills 1 tick, Critical fills 4 in the danger colour.
 * The ticks are decorative; the visible label carries the meaning.
 */
export default function PriorityMark({ priority, className }) {
  const filled = PRIORITIES.indexOf(priority) + 1
  const isCritical = priority === PRIORITY.CRITICAL
  return (
    <span className={clsx('inline-flex items-center gap-2 text-sm text-ink', className)}>
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        {PRIORITIES.map((level, index) => (
          <span
            key={level}
            className={clsx(
              'h-3.5 w-1.5 rounded-[1px] border',
              index < filled
                ? isCritical
                  ? 'border-danger bg-danger'
                  : 'border-ink-2 bg-ink-2'
                : 'border-rule-strong bg-transparent',
            )}
          />
        ))}
      </span>
      <span className={clsx(isCritical && 'font-semibold text-danger')}>
        {PRIORITY_LABEL[priority]}
      </span>
    </span>
  )
}
