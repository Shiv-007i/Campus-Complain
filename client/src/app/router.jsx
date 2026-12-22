import { createBrowserRouter } from 'react-router'
import RequireRole from '@/app/RequireRole.jsx'
import RoleRedirect from '@/app/RoleRedirect.jsx'
import { LOGIN_PATH, ROUTES } from '@/app/routes.js'
import ConnectedAppShell from '@/components/layout/ConnectedAppShell.jsx'
import { ROLE } from '@/domain/constants.js'
import ChooseLoginPage from '@/pages/auth/ChooseLoginPage.jsx'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import CrashPage from '@/pages/system/CrashPage.jsx'
import ForbiddenPage from '@/pages/system/ForbiddenPage.jsx'
import NotFoundPage from '@/pages/system/NotFoundPage.jsx'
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

const staffIssuePage = () => import('@/pages/shared/StaffIssuePage.jsx')
const analyticsPage = () => import('@/pages/shared/AnalyticsPage.jsx')

// `key` gives each role a fresh form, so nothing typed on one page shows on another.
const loginRoutes = Object.entries(LOGIN_PATH).map(([role, path]) => ({
  path,
  element: <LoginPage key={role} role={role} />,
}))

const devRoutes = import.meta.env.DEV
  ? [
      lazyPage(ROUTES.DESIGN, () => import('@/pages/dev/DesignPage.jsx')),
      lazyPage(ROUTES.DESIGN_ISSUE, () => import('@/pages/dev/IssueDetailMockup.jsx')),
    ]
  : []

const routes = [
  { path: '/', Component: RoleRedirect },
  { path: ROUTES.LOGIN, Component: ChooseLoginPage },
  ...loginRoutes,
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
      lazyPage('issues/:code', staffIssuePage),
      lazyPage('analytics', analyticsPage),
      lazyPage('notifications', () => import('@/pages/shared/NotificationsPage.jsx')),
    ],
  },
  // Staff and admin have their own areas and stay out of /coordinator (D-015).
  {
    path: ROUTES.STAFF_HOME,
    element: (
      <RequireRole allowedRoles={[ROLE.STAFF]}>
        <ConnectedAppShell />
      </RequireRole>
    ),
    children: [
      { ...lazyPage(undefined, () => import('@/pages/staff/WorkListPage.jsx')), index: true },
      lazyPage('issues/:code', staffIssuePage),
      lazyPage('notifications', () => import('@/pages/shared/NotificationsPage.jsx')),
    ],
  },
  {
    path: ROUTES.ADMIN_HOME,
    element: (
      <RequireRole allowedRoles={[ROLE.ADMIN]}>
        <ConnectedAppShell />
      </RequireRole>
    ),
    children: [
      {
        ...lazyPage(undefined, () => import('@/pages/admin/OverviewPage.jsx')),
        index: true,
      },
      lazyPage('issues', () => import('@/pages/coordinator/IssueQueuePage.jsx')),
      lazyPage('issues/:code', staffIssuePage),
      lazyPage('analytics', analyticsPage),
      lazyPage('people', () => import('@/pages/admin/PeoplePage.jsx')),
      lazyPage('campus', () => import('@/pages/admin/CampusPage.jsx')),
      lazyPage('notifications', () => import('@/pages/shared/NotificationsPage.jsx')),
    ],
  },
  ...devRoutes,
  { path: '*', Component: NotFoundPage },
]

// One parent for every page, so a page that breaks never leaves an empty screen.
export const router = createBrowserRouter([{ ErrorBoundary: CrashPage, children: routes }])
