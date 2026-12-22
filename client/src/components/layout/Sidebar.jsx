import { clsx } from 'clsx'
import { Link } from 'react-router'

/**
 * Desktop sidebar (README §14.5): 240 px with labels from 1024 px, an icon rail
 * from 640 px, hidden on mobile (the bottom bar takes over).
 * `items` are { to, label, Icon }; `currentPath` marks the active link.
 */
export default function Sidebar({ items, currentPath, institution }) {
  const currentIndex = items.findIndex((item) => item.to === currentPath)
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-16 shrink-0 flex-col self-start bg-night sm:flex lg:w-60"
    >
      <div className="flex h-16 items-center px-5">
        <span className="font-display text-xl font-normal text-night-ink">
          C<span className="hidden lg:inline">ampusFix</span>
        </span>
      </div>
      <ul className="relative flex flex-col gap-1 p-2">
        {/* Glides to the current page: every row is 44 px tall with a 4 px gap. */}
        {currentIndex >= 0 && (
          <li
            aria-hidden="true"
            className="absolute inset-x-2 top-2 h-11 rounded-full bg-paper transition-transform duration-300 ease-rise"
            style={{ transform: `translateY(${currentIndex * 48}px)` }}
          />
        )}
        {items.map(({ to, label, Icon }) => {
          const current = currentPath === to
          return (
            <li key={to} className="relative">
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                title={label}
                className={clsx(
                  'group flex min-h-11 items-center justify-center gap-3 rounded-full px-3.5 text-base lg:justify-start',
                  'transition-colors duration-150',
                  current
                    ? 'font-medium text-ink'
                    : 'text-night-ink-2 hover:text-night-ink focus-visible:outline-ember',
                )}
              >
                <Icon
                  aria-hidden="true"
                  className={clsx(
                    'size-5 shrink-0 transition-transform duration-300 ease-pop group-hover:scale-115',
                    current && 'text-accent',
                  )}
                />
                <span className="sr-only lg:not-sr-only">
                  {current ? label : <span className="draw-line">{label}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      {institution && (
        <p className="mt-auto hidden border-t border-night-rule p-5 text-xs text-night-ink-2 lg:block">
          {institution}
        </p>
      )}
    </nav>
  )
}
