import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNavigationType } from 'react-router'
import Input from '@/components/ui/Input.jsx'

/**
 * A search box with a magnifier icon and a visually hidden label. The browser owns
 * the text while someone types: `value` comes back from the URL a moment later, and
 * writing it into the box would move the cursor to the end.
 */
export default function SearchField({ id, label, className, value, ...props }) {
  const inputRef = useRef(null)
  const isBack = useNavigationType() === 'POP'
  useEffect(() => {
    const input = inputRef.current
    // After Back or Forward the box follows the address, even while it has the focus.
    if ((isBack || input !== document.activeElement) && input.value !== value) input.value = value
  }, [value, isBack])
  return (
    <div className={clsx('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
      />
      <Input
        ref={inputRef}
        id={id}
        type="search"
        className="pl-9"
        defaultValue={value}
        {...props}
      />
    </div>
  )
}
