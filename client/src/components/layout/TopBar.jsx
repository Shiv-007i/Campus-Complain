import { Bell, ChevronDown, KeyRound, LogOut, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Avatar from '@/components/ui/Avatar.jsx'

const DEMO_MODE = String(import.meta.env.VITE_DEMO_MODE ?? 'true') === 'true'

/**
 * Top bar (README §13.1, §14.5, §8.4): wordmark on small screens, notifications
 * bell with unread badge, and user menu with Sign out and Reset demo data.
 */
export default function TopBar({
  userName,
  userIdentifier,
  unreadCount = 0,
  notificationsPath,
  onLogout,
  onResetDemo,
  onChangePassword,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const bellLabel =
    unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications, none unread'

  return (
    <header className="flex h-16 items-center gap-3 border-b border-rule bg-paper px-4 sm:px-6">
      <span className="font-display text-xl font-semibold text-ink sm:hidden">CampusFix</span>
      <div className="ml-auto flex items-center gap-2">
        {notificationsPath && (
          <Link
            to={notificationsPath}
            aria-label={bellLabel}
            className="relative inline-flex size-11 items-center justify-center rounded-sm text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Bell aria-hidden="true" className="size-5" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1 left-6 min-w-4 rounded-sm bg-danger px-1 text-center font-mono text-xs leading-4 text-accent-ink"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        )}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label={`${userName}, account menu`}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-sm text-ink hover:bg-surface-2"
          >
            <span aria-hidden="true">
              <Avatar name={userName} />
            </span>
            <span className="hidden max-w-40 truncate md:inline">{userName}</span>
            <ChevronDown aria-hidden="true" className="size-4 text-ink-2" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-1 w-60 rounded-md border border-rule bg-surface py-1 shadow-popover"
            >
              <div className="border-b border-rule px-4 py-2.5">
                <p className="truncate text-sm font-medium text-ink">{userName}</p>
                {userIdentifier && <p className="font-mono text-xs text-ink-2">{userIdentifier}</p>}
              </div>
              {DEMO_MODE && onResetDemo && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onResetDemo()
                  }}
                  className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-sm text-ink hover:bg-surface-2"
                >
                  <RotateCcw aria-hidden="true" className="size-4 text-ink-2" />
                  Reset demo data
                </button>
              )}
              {onChangePassword && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onChangePassword()
                  }}
                  className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-sm text-ink hover:bg-surface-2"
                >
                  <KeyRound aria-hidden="true" className="size-4 text-ink-2" />
                  Change password
                </button>
              )}
              {onLogout && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                  className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-sm text-ink hover:bg-surface-2"
                >
                  <LogOut aria-hidden="true" className="size-4 text-ink-2" />
                  Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
