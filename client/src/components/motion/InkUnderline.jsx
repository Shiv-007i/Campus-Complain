import { clsx } from 'clsx'

// A slightly uneven stroke, like a pen pulled across the page.
const STROKE = 'M1 6.2 C 14 3.8, 27 7.4, 41 5.1 S 66 3.6, 79 5.8 S 94 6.9, 99 4.6'

/**
 * Wraps a word with a hand-drawn underline (D-017). It draws when the nearest
 * `.ink-trigger` is hovered or focused, when `active` is true, or once on mount
 * with `drawOnMount` (used for page titles).
 */
export default function InkUnderline({ children, active, drawOnMount = false, className }) {
  return (
    <span className={clsx('ink', className)} data-active={active ? 'true' : undefined}>
      {children}
      <svg
        className={clsx('ink-line', drawOnMount && 'is-drawn')}
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={STROKE} pathLength="1" />
      </svg>
    </span>
  )
}
