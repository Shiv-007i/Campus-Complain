import InkUnderline from '@/components/motion/InkUnderline.jsx'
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
      className="sticky top-0 hidden h-dvh w-16 shrink-0 flex-col self-start border-r border-rule bg-surface-2 sm:flex lg:w-60"
    >
      <div className="flex h-16 items-center border-b border-rule px-4">
        <span className="font-display text-xl font-semibold text-ink">
          C<span className="hidden lg:inline">ampusFix</span>
        </span>
      </div>
      <ul className="relative flex flex-col gap-1 p-2">
        {/* Glides to the current page: every row is 44 px tall with a 4 px gap. */}
        {currentIndex >= 0 && (
          <li
            aria-hidden="true"
            className="absolute inset-x-2 top-2 h-11 rounded-sm bg-accent shadow-card transition-transform duration-300 ease-soft"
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
                  'group ink-trigger flex min-h-11 items-center justify-center gap-3 rounded-sm px-3 text-base lg:justify-start',
                  'transition-colors duration-300',
                  current ? 'font-medium text-accent-ink' : 'text-ink-2 hover:text-ink',
                )}
              >
                <Icon
                  aria-hidden="true"
                  className="size-5 shrink-0 transition-transform duration-300 ease-pop group-hover:scale-115"
                />
                <span className="sr-only lg:not-sr-only">
                  {current ? label : <InkUnderline>{label}</InkUnderline>}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      {institution && (
        <p className="mt-auto hidden border-t border-rule p-4 text-xs text-ink-2 lg:block">
          {institution}
        </p>
      )}
    </nav>
  )
}
