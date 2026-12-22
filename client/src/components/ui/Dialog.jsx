import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

/**
 * A modal built on the native <dialog> element (README §14.8): showModal() traps
 * focus, Esc closes it, and the browser returns focus to the opener on close.
 * Pops in while the page behind it dims (D-026).
 */
export default function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto w-[min(92vw,40rem)] animate-enter rounded-md border border-rule bg-surface p-0 text-ink shadow-popover backdrop:animate-page backdrop:bg-ink/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3">
        <h2 id={titleId} className="font-display text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="inline-flex size-11 items-center pop justify-center rounded-full text-ink-2 hover:bg-surface-2"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}
