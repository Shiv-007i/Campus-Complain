import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'

/** Collapsible demo accounts for one role (README §8.1). `accounts` is [label, ID] pairs. */
export default function DemoAccounts({ accounts, onFill }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="mt-8 border-t border-rule pt-5">
      <button
        type="button"
        onClick={() => setOpen((now) => !now)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between rounded-sm text-left text-sm font-medium text-ink-2 hover:text-ink"
      >
        <span>Demo accounts</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul className="panel mt-2 animate-enter divide-y divide-rule">
          {accounts.map(([label, identifier]) => (
            <li key={identifier} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{label}</p>
                <p className="font-mono text-xs text-ink-2">{identifier}</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                aria-label={`Fill ${label}, ${identifier}`}
                onClick={() => onFill(identifier)}
              >
                Fill
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
