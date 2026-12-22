import { clsx } from 'clsx'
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
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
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
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-rule bg-paper px-4 sm:px-6">
      <span className="font-display text-xl font-semibold text-ink sm:hidden">CampusFix</span>
      <div className="ml-auto flex items-center gap-2">
        {notificationsPath && (
          <Link
            to={notificationsPath}
            aria-label={bellLabel}
            className="pop relative inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            {/* A new key replays the swing each time the number of alerts goes up or down. */}
            <Bell
              key={unreadCount}
              aria-hidden="true"
              className={clsx('size-5 origin-top', unreadCount > 0 && 'animate-ring')}
            />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1 left-6 min-w-4 animate-enter rounded-full bg-danger px-1 text-center font-mono text-xs leading-4 text-accent-ink"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        )}

        <div
          ref={menuRef}
          className="relative"
          // Tabbing past the last entry closes the menu.
          onBlur={(event) => {
            const next = event.relatedTarget
            if (next && !event.currentTarget.contains(next)) setMenuOpen(false)
          }}
        >
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label={`${userName}, account menu`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm text-ink transition-colors hover:bg-surface-2"
          >
            <span aria-hidden="true">
              <Avatar name={userName} />
            </span>
            <span className="hidden max-w-40 truncate md:inline">{userName}</span>
            <ChevronDown
              aria-hidden="true"
              className={clsx(
                'size-4 text-ink-2 transition-transform duration-300 ease-soft',
                menuOpen && 'rotate-180',
              )}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-1 w-60 origin-top-right animate-enter overflow-hidden rounded-md border border-rule bg-surface py-1 shadow-popover"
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
                    // The dialog returns the focus to where it was when it opened.
                    menuButtonRef.current?.focus()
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
