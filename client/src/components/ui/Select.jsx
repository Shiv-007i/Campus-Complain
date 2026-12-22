import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import { CONTROL_CLASSES } from '@/components/ui/controlClasses.js'

const renderOption = ({ value, label }) => (
  <option key={value} value={value}>
    {label}
  </option>
)

/**
 * A native <select>: keyboard and screen-reader support come free.
 * `options` is [{ value, label }], or [{ group, options }] for titled groups;
 * `placeholder` adds an empty first choice.
 */
export default function Select({ options, placeholder, className, ...props }) {
  return (
    <span className="relative block">
      <select
        className={clsx(
          CONTROL_CLASSES,
          'min-h-11 cursor-pointer appearance-none pr-9 text-ellipsis',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) =>
          option.group ? (
            <optgroup key={option.group} label={option.group}>
              {option.options.map(renderOption)}
            </optgroup>
          ) : (
            renderOption(option)
          ),
        )}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-2"
      />
    </span>
  )
}
