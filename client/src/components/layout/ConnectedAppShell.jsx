import { Suspense, lazy, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { LOGIN_PATH, NOTIFICATIONS_PATH, ROUTES } from '@/app/routes.js'
import AppShell from '@/components/layout/AppShell.jsx'
import { COORDINATOR_NAV } from '@/components/layout/coordinatorNav.js'
import { ADMIN_NAV, STAFF_NAV } from '@/components/layout/staffAdminNav.js'
import { STUDENT_NAV } from '@/components/layout/studentNav.js'
import { useToast } from '@/components/ui/toastContext.js'
import { ROLE } from '@/domain/constants.js'
import PageFade from '@/components/motion/PageFade.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useLiveAlerts, useNotifications } from '@/hooks/useNotifications.js'
import { useRoleTheme } from '@/hooks/useRoleTheme.js'
import { USE_MOCK } from '@/services/http.js'

// Loaded when opened, so its form code is not part of every page.
const PasswordDialog = lazy(() => import('@/components/layout/PasswordDialog.jsx'))

const NAV_BY_ROLE = {
  [ROLE.STUDENT]: STUDENT_NAV,
  [ROLE.COORDINATOR]: COORDINATOR_NAV,
  [ROLE.STAFF]: STAFF_NAV,
  [ROLE.ADMIN]: ADMIN_NAV,
}

const INSTITUTION = import.meta.env.VITE_INSTITUTION_NAME ?? 'Demo Institute of Technology'

function activeNavMatch(navItems, pathname) {
  const exact = navItems.find((item) => item.to === pathname)
  if (exact) return exact.to
  // The admin reaches notifications from the bell; no menu entry stands for that page.
  if (pathname.endsWith('/notifications')) return pathname
  const prefix = navItems
    .filter((item) => pathname.startsWith(`${item.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0] // the closest match, not the role's home
  return prefix?.to ?? pathname
}

/**
 * Connected AppShell layout route wired to auth, notifications bell and demo reset (§14.5, §16).
 */
export default function ConnectedAppShell() {
  const { user, resetDemoData } = useAuth()
  const { data: notifResponse } = useNotifications(Boolean(user))
  const location = useLocation()
  const navigate = useNavigate()
  const showToast = useToast()
  useRoleTheme(user?.role)
  useLiveAlerts(notifResponse?.data, showToast)
  const [passwordOpen, setPasswordOpen] = useState(false)

  const navItems = NAV_BY_ROLE[user?.role] ?? []
  const currentPath = activeNavMatch(navItems, location.pathname)
  const unreadCount = notifResponse?.meta?.unreadCount ?? 0

  // The login page ends the session, so a form with unsaved text can ask first.
  const handleLogout = () => navigate(LOGIN_PATH[user.role])

  const handleResetDemo = () => {
    resetDemoData()
    showToast('Demo data was reset. Sign in to explore the fresh dataset.', { tone: 'info' })
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <AppShell
      navItems={navItems}
      currentPath={currentPath}
      institution={INSTITUTION}
      userName={user?.name ?? 'User'}
      userIdentifier={user?.identifier}
      unreadCount={unreadCount}
      notificationsPath={NOTIFICATIONS_PATH[user?.role]}
      onLogout={handleLogout}
      onChangePassword={USE_MOCK ? undefined : () => setPasswordOpen(true)}
      // The server's demo data is reset with `npm run db:reset`, never from a browser.
      onResetDemo={USE_MOCK ? handleResetDemo : undefined}
    >
      {/* A new key per address replays the short fade (D-026). */}
      <PageFade key={location.pathname}>
        <Outlet />
      </PageFade>
      {passwordOpen && (
        <Suspense>
          <PasswordDialog onClose={() => setPasswordOpen(false)} />
        </Suspense>
      )}
    </AppShell>
  )
}
