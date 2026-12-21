import { createBrowserRouter } from 'react-router'
import RequireRole from '@/app/RequireRole.jsx'
import RoleRedirect from '@/app/RoleRedirect.jsx'
import { ROUTES } from '@/app/routes.js'
import { ROLE } from '@/domain/constants.js'
import LoginPage from '@/pages/auth/LoginPage.jsx'
import ComingSoon from '@/pages/system/ComingSoon.jsx'
import ForbiddenPage from '@/pages/system/ForbiddenPage.jsx'
import NotFoundPage from '@/pages/system/NotFoundPage.jsx'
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
        <ComingSoon title="Student dashboard" />
      </RequireRole>
    ),
  },
  {
    path: ROUTES.COORDINATOR_HOME,
    element: (
      <RequireRole allowedRoles={[ROLE.COORDINATOR, ROLE.ADMIN, ROLE.STAFF]}>
        <ComingSoon title="Coordinator dashboard" />
      </RequireRole>
    ),
  },
  ...devRoutes,
  { path: '*', Component: NotFoundPage },
])
