import { Navigate } from 'react-router'
import { ROUTES, homePathForRole } from '@/app/routes.js'
import { useAuth } from '@/hooks/useAuth.js'
import RouteLoading from '@/pages/system/RouteLoading.jsx'

/** Redirects `/` to the signed-in user's home page or `/login` (§13). */
export default function RoleRedirect() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <RouteLoading />
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />
  return <Navigate to={homePathForRole(user.role)} replace />
}
