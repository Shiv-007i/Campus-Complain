import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { clsx } from 'clsx'
import { useEffect, useState } from 'react'

// Each tone has its own icon, so the meaning never rests on colour alone (§5.2).
const TONES = {
  success: { Icon: CircleCheck, iconClass: 'text-status-resolved' },
  info: { Icon: Info, iconClass: 'text-accent' },
  error: { Icon: CircleAlert, iconClass: 'text-danger' },
}
// Errors stay until dismissed, since they usually ask the reader to do something.
// An alert is news with a sentence to read; a confirmation is a glance.
const AUTO_DISMISS_MS = { success: 5000, info: 10_000 }
const EXIT_MS = 200

/** One toast: enters with a short fade and scale (§14.7), closes itself or by its button. */
export default function Toast({ id, message, tone, onDismiss }) {
  const { Icon, iconClass } = TONES[tone]

  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!leaving) return undefined
    const timer = setTimeout(() => onDismiss(id), EXIT_MS)
    return () => clearTimeout(timer)
  }, [leaving, id, onDismiss])

  useEffect(() => {
    if (tone === 'error') return undefined
    const timer = setTimeout(() => setLeaving(true), AUTO_DISMISS_MS[tone])
    return () => clearTimeout(timer)
  }, [tone])

  return (
    <div
      className={clsx(
        'flex items-start gap-3 rounded-md border border-rule bg-surface py-2 pr-2 pl-4 text-sm text-ink shadow-popover',
        leaving
          ? 'translate-x-6 opacity-0 transition-[opacity,translate] duration-200 ease-in'
          : 'animate-enter',
      )}
    >
      <Icon aria-hidden="true" className={`mt-2.5 size-4 shrink-0 ${iconClass}`} />
      <p className="flex-1 py-2">{message}</p>
      <button
        type="button"
        onClick={() => setLeaving(true)}
        aria-label="Dismiss notification"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
