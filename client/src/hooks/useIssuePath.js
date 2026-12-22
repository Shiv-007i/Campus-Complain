import { issuePathForRole } from '@/app/routes.js'
import { useAuth } from '@/hooks/useAuth.js'

/** Turns an issue code into the signed-in role's own page for it. */
export function useIssuePath() {
  const { user } = useAuth()
  return (code) => issuePathForRole(user?.role, code)
}
