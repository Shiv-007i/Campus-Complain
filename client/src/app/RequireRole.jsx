import { Navigate, useLocation } from 'react-router'
import { LOGIN_PATH, ROUTES } from '@/app/routes.js'
import LoadError from '@/components/ui/LoadError.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

/**
 * Route guard (README §13, P1-15):
 * - unauthenticated → that area's own login page (preserving intended destination)
 * - wrong role → /403
 */
export default function RequireRole({ allowedRoles, children }) {
  const { user, isLoading, checkError, checkAgain } = useAuth()
  const location = useLocation()

  if (isLoading) return <RouteLoading />
  if (checkError) {
    return (
      <main className="mx-auto max-w-content p-6">
        <LoadError title="Could not open this page" error={checkError} onRetry={checkAgain} />
      </main>
    )
  }
  if (!user) {
    return <Navigate to={LOGIN_PATH[allowedRoles[0]]} state={{ from: location }} replace />
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />
  }
  return children
}
