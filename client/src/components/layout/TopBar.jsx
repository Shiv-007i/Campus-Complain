import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import Avatar from '@/components/ui/Avatar.jsx'

/**
 * Top bar (README §13.1, §14.5): the wordmark on small screens, the bell with
 * the unread count, and the signed-in user. The user menu arrives in P1-16.
 */
export default function TopBar({ userName, unreadCount = 0, notificationsPath }) {
  const bellLabel =
    unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications, none unread'
  return (
    <header className="flex h-16 items-center gap-3 border-b border-rule bg-paper px-4 sm:px-6">
      <span className="font-display text-xl font-semibold text-ink sm:hidden">CampusFix</span>
      <div className="ml-auto flex items-center gap-2">
        <Link
          to={notificationsPath}
          aria-label={bellLabel}
          className="relative inline-flex size-11 items-center justify-center rounded-sm text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          <Bell aria-hidden="true" className="size-5" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 min-w-4 rounded-sm bg-danger px-1 text-center font-mono text-[0.6875rem] leading-4 text-accent-ink"
            >
              {unreadCount}
            </span>
          )}
        </Link>
        <span className="flex items-center gap-2 text-sm text-ink">
          <Avatar name={userName} />
          <span className="hidden md:inline">{userName}</span>
        </span>
      </div>
    </header>
  )
}
