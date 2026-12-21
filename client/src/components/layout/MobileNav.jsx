import { clsx } from 'clsx'
import { Link } from 'react-router'

/**
 * Bottom navigation for phones under 640 px (README §14.5): Home, Report,
 * Complaints, Alerts. Each item is at least 44 px tall.
 */
export default function MobileNav({ items, currentPath, className }) {
  return (
    <nav
      aria-label="Main"
      className={clsx('border-t border-rule bg-surface-2 sm:hidden', className)}
    >
      <ul className="grid grid-cols-4">
        {items.map(({ to, short, Icon }) => {
          const current = currentPath === to
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                className={clsx(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs',
                  current ? 'font-semibold text-accent' : 'text-ink-2',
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
