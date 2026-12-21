import { Navigate, useLocation } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import { useAuth } from '@/hooks/useAuth.js'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

/**
 * Route guard (README §13, P1-15):
 * - unauthenticated → /login (preserving intended destination)
 * - wrong role → /403
 */
export default function RequireRole({ allowedRoles, children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <RouteLoading />
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />
  }
  return children
}
