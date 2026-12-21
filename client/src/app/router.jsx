import { createBrowserRouter } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import RouteLoading from '@/pages/system/RouteLoading.jsx'
import StartPage from '@/pages/system/StartPage.jsx'

// Dev-only design proposal (README §13, P1-08). In a production build
// import.meta.env.DEV is false, so these routes and their lazy imports are
// removed and the pages never ship.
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

// Data router (README §9.1), created once outside React: React Router's docs say
// a data router must not be held in React state.
// P1-15 adds login, role redirect and protected routes.
export const router = createBrowserRouter([{ path: '/', Component: StartPage }, ...devRoutes])
