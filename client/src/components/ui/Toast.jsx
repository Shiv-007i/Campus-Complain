import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useEffect } from 'react'

// Each tone has its own icon, so the meaning never rests on colour alone (§5.2).
const TONES = {
  success: { Icon: CircleCheck, iconClass: 'text-status-resolved' },
  info: { Icon: Info, iconClass: 'text-accent' },
  error: { Icon: CircleAlert, iconClass: 'text-danger' },
}
// Errors stay until dismissed, since they usually ask the reader to do something.
const AUTO_DISMISS_MS = 5000

/** One toast: enters with a short fade and scale (§14.7), closes itself or by its button. */
export default function Toast({ id, message, tone, onDismiss }) {
  const { Icon, iconClass } = TONES[tone]

  useEffect(() => {
    if (tone === 'error') return undefined
    const timer = setTimeout(() => onDismiss(id), AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [id, tone, onDismiss])

  return (
    <div className="flex animate-enter items-start gap-3 rounded-md border border-rule bg-surface py-2 pr-2 pl-4 text-sm text-ink shadow-popover">
      <Icon aria-hidden="true" className={`mt-2.5 size-4 shrink-0 ${iconClass}`} />
      <p className="flex-1 py-2">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-ink-2 hover:bg-surface-2"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
