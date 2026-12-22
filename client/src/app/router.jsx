import { createBrowserRouter } from 'react-router'
import RequireRole from '@/app/RequireRole.jsx'
import RoleRedirect from '@/app/RoleRedirect.jsx'
import { ROUTES } from '@/app/routes.js'
import ConnectedAppShell from '@/components/layout/ConnectedAppShell.jsx'
import { ROLE } from '@/domain/constants.js'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import ForbiddenPage from '@/pages/system/ForbiddenPage.jsx'
import NotFoundPage from '@/pages/system/NotFoundPage.jsx'
import ComingSoon from '@/pages/system/ComingSoon.jsx'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

/**
 * A route whose page loads on first visit, so each role downloads only its own
 * pages. Login and the system pages stay in the main bundle so they never wait.
 */
function lazyPage(path, load) {
  return {
    path,
    HydrateFallback: RouteLoading,
    lazy: async () => ({ Component: (await load()).default }),
  }
}

const devRoutes = import.meta.env.DEV
  ? [
      lazyPage(ROUTES.DESIGN, () => import('@/pages/dev/DesignPage.jsx')),
      lazyPage(ROUTES.DESIGN_ISSUE, () => import('@/pages/dev/IssueDetailMockup.jsx')),
    ]
  : []

export const router = createBrowserRouter([
  { path: '/', Component: RoleRedirect },
  { path: ROUTES.LOGIN, Component: LoginPage },
  { path: ROUTES.FORBIDDEN, Component: ForbiddenPage },
  {
    path: ROUTES.STUDENT_HOME,
    element: (
      <RequireRole allowedRoles={[ROLE.STUDENT]}>
        <ConnectedAppShell />
      </RequireRole>
    ),
    children: [
      { ...lazyPage(undefined, () => import('@/pages/student/DashboardPage.jsx')), index: true },
      lazyPage('report', () => import('@/pages/student/ReportIssuePage.jsx')),
      lazyPage('complaints', () => import('@/pages/student/MyComplaintsPage.jsx')),
      lazyPage('complaints/:code', () => import('@/pages/student/IssueDetailPage.jsx')),
      lazyPage('notifications', () => import('@/pages/shared/NotificationsPage.jsx')),
    ],
  },
  {
    path: ROUTES.COORDINATOR_HOME,
    element: (
      <RequireRole allowedRoles={[ROLE.COORDINATOR]}>
        <ConnectedAppShell />
      </RequireRole>
    ),
    children: [
      {
        ...lazyPage(undefined, () => import('@/pages/coordinator/DashboardPage.jsx')),
        index: true,
      },
      lazyPage('issues', () => import('@/pages/coordinator/IssueQueuePage.jsx')),
      lazyPage('issues/:code', () => import('@/pages/coordinator/IssueDetailPage.jsx')),
      lazyPage('notifications', () => import('@/pages/shared/NotificationsPage.jsx')),
    ],
  },
  // Staff and admin stay out of /coordinator (D-015); their screens come in Phase 4.
  ...[
    [ROUTES.STAFF_HOME, ROLE.STAFF],
    [ROUTES.ADMIN_HOME, ROLE.ADMIN],
  ].map(([path, role]) => ({
    path,
    element: (
      <RequireRole allowedRoles={[role]}>
        <ConnectedAppShell />
      </RequireRole>
    ),
    children: [{ index: true, Component: ComingSoon }],
  })),
  ...devRoutes,
  { path: '*', Component: NotFoundPage },
])
