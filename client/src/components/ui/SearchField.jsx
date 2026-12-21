import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import Input from '@/components/ui/Input.jsx'

/** A search box with a magnifier icon and a visually hidden label. */
export default function SearchField({ id, label, className, ...props }) {
  return (
    <div className={clsx('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
      />
      <Input id={id} type="search" className="pl-9" {...props} />
    </div>
  )
}
