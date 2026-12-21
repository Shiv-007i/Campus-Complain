import { createBrowserRouter } from 'react-router'
import RequireRole from '@/app/RequireRole.jsx'
import RoleRedirect from '@/app/RoleRedirect.jsx'
import { ROUTES } from '@/app/routes.js'
import ConnectedAppShell from '@/components/layout/ConnectedAppShell.jsx'
import { ROLE } from '@/domain/constants.js'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import CoordinatorDashboardPage from '@/pages/coordinator/DashboardPage.jsx'
import CoordinatorIssueDetailPage from '@/pages/coordinator/IssueDetailPage.jsx'
import IssueQueuePage from '@/pages/coordinator/IssueQueuePage.jsx'
import StudentDashboardPage from '@/pages/student/DashboardPage.jsx'
import StudentIssueDetailPage from '@/pages/student/IssueDetailPage.jsx'
import MyComplaintsPage from '@/pages/student/MyComplaintsPage.jsx'
import NotificationsPage from '@/pages/student/NotificationsPage.jsx'
import ReportIssuePage from '@/pages/student/ReportIssuePage.jsx'
import ForbiddenPage from '@/pages/system/ForbiddenPage.jsx'
import NotFoundPage from '@/pages/system/NotFoundPage.jsx'
import ComingSoon from '@/pages/system/ComingSoon.jsx'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

const devRoutes = import.meta.env.DEV
  ? [
      {
        path: ROUTES.DESIGN,
        HydrateFallback: RouteLoading,
        lazy: async () => ({ Component: (await import('@/pages/dev/DesignPage.jsx')).default }),
      },
      {
        path: ROUTES.DESIGN_ISSUE,
        HydrateFallback: RouteLoading,
        lazy: async () => ({
          Component: (await import('@/pages/dev/IssueDetailMockup.jsx')).default,
        }),
      },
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
      { index: true, Component: StudentDashboardPage },
      { path: 'report', Component: ReportIssuePage },
      { path: 'complaints', Component: MyComplaintsPage },
      { path: 'complaints/:code', Component: StudentIssueDetailPage },
      { path: 'notifications', Component: NotificationsPage },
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
      { index: true, Component: CoordinatorDashboardPage },
      { path: 'issues', Component: IssueQueuePage },
      { path: 'issues/:code', Component: CoordinatorIssueDetailPage },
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
