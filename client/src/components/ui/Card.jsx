import { clsx } from 'clsx'
import { useId } from 'react'

/**
 * A round panel (D-026).
 * With a `title` it becomes a labelled <section> with a serif heading and
 * an optional `actions` slot on the right.
 */
export default function Card({ title, actions, className, children }) {
  const headingId = useId()
  const Tag = title ? 'section' : 'div'
  return (
    <Tag
      aria-labelledby={title ? headingId : undefined}
      className={clsx('panel p-5 sm:p-6', className)}
    >
      {title && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={headingId} className="font-display text-lg font-semibold text-ink">
            {title}
          </h2>
          {actions}
        </div>
      )}
      {children}
    </Tag>
  )
}
