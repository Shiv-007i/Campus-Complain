import { clsx } from 'clsx'
import { CONTROL_CLASSES } from '@/components/ui/controlClasses.js'

/**
 * A native <select>: keyboard and screen-reader support come free.
 * `options` is [{ value, label }]; `placeholder` adds an empty first choice.
 */
export default function Select({ options, placeholder, className, ...props }) {
  return (
    <select className={clsx(CONTROL_CLASSES, 'min-h-11', className)} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
