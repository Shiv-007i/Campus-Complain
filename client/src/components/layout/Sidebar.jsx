import InkUnderline from '@/components/motion/InkUnderline.jsx'
import RollText from '@/components/motion/RollText.jsx'
import { clsx } from 'clsx'
import { Link } from 'react-router'

/**
 * Desktop sidebar (README §14.5): 240 px with labels from 1024 px, an icon rail
 * from 640 px, hidden on mobile (the bottom bar takes over).
 * `items` are { to, label, Icon }; `currentPath` marks the active link.
 */
export default function Sidebar({ items, currentPath, institution }) {
  return (
    <nav
      aria-label="Main"
      className="hidden w-16 shrink-0 flex-col border-r border-rule bg-surface-2 sm:flex lg:w-60"
    >
      <div className="flex h-16 items-center border-b border-rule px-4">
        <span className="font-display text-xl font-semibold text-ink">
          C<span className="hidden lg:inline">ampusFix</span>
        </span>
      </div>
      <ul className="flex flex-col gap-1 p-2">
        {items.map(({ to, label, Icon }) => {
          const current = currentPath === to
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                title={label}
                className={clsx(
                  'ink-trigger roll-trigger flex min-h-11 items-center justify-center gap-3 rounded-sm px-3 text-base lg:justify-start',
                  current
                    ? 'border border-rule bg-surface font-medium text-accent'
                    : 'text-ink-2 hover:bg-surface hover:text-ink',
                )}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                <span className="sr-only lg:not-sr-only">
                  <InkUnderline active={current}>
                    <RollText>{label}</RollText>
                  </InkUnderline>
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
