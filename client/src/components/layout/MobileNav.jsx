import { clsx } from 'clsx'
import { Link } from 'react-router'

/**
 * Bottom navigation for phones under 640 px (README §14.5).
 * Each item is at least 44 px tall.
 */
export default function MobileNav({ items, currentPath, className }) {
  const currentIndex = items.findIndex((item) => item.to === currentPath)
  return (
    <nav
      aria-label="Mobile"
      className={clsx('z-20 border-t border-rule bg-surface-2 sm:hidden', className)}
    >
      <ul className="relative grid auto-cols-fr grid-flow-col">
        {currentIndex >= 0 && (
          <li
            aria-hidden="true"
            className="absolute top-0 left-0 h-1 rounded-b-full bg-accent transition-transform duration-300 ease-soft"
            style={{
              width: `${100 / items.length}%`,
              transform: `translateX(${currentIndex * 100}%)`,
            }}
          />
        )}
        {items.map(({ to, short, Icon }) => {
          const current = currentPath === to
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                className={clsx(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs transition-colors duration-300',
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
