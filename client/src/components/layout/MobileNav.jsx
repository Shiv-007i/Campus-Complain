import { clsx } from 'clsx'
import { Link } from 'react-router'

/**
 * Bottom navigation for phones under 640 px (README §14.5).
 * Each item is at least 44 px tall.
 */
export default function MobileNav({ items, currentPath, className }) {
  return (
    <nav
      aria-label="Mobile"
      className={clsx('z-20 border-t border-rule bg-surface-2 sm:hidden', className)}
    >
      <ul className="grid auto-cols-fr grid-flow-col">
        {items.map(({ to, short, Icon }) => {
          const current = currentPath === to
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                className={clsx(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 text-xs',
                  current
                    ? 'border-accent font-semibold text-accent'
                    : 'border-transparent text-ink-2',
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                {short}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
