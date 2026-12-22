import { clsx } from 'clsx'
import { useId } from 'react'

/**
 * A round panel (D-026).
 * With a `title` it becomes a labelled <section> with a serif heading and
 * an optional `actions` slot on the right. Pass headingLevel="h1" when it is the whole page.
 */
export default function Card({
  title,
  headingLevel: Heading = 'h2',
  actions,
  className,
  children,
}) {
  const headingId = useId()
  const Tag = title ? 'section' : 'div'
  return (
    <Tag
      aria-labelledby={title ? headingId : undefined}
      className={clsx('panel p-5 sm:p-6', className)}
    >
      {title && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <Heading id={headingId} className="font-display text-lg font-semibold text-ink">
            {title}
          </Heading>
          {actions}
        </div>
      )}
      {children}
    </Tag>
  )
}
