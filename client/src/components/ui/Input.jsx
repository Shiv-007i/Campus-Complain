import { clsx } from 'clsx'
import { CONTROL_CLASSES } from '@/components/ui/controlClasses.js'

/** A text input, 44 px tall. Use inside FormField for its label and errors. */
export default function Input({ className, type = 'text', ...props }) {
  return <input type={type} className={clsx(CONTROL_CLASSES, 'min-h-11', className)} {...props} />
}
