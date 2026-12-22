import { clsx } from 'clsx'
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
    <select className={clsx(CONTROL_CLASSES, 'min-h-11', className)} {...props}>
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
  )
}
