import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { homePathForRole } from '@/app/routes.js'
import { useAuth } from '@/hooks/useAuth.js'

/**
 * The start page and the login pages end the session of whoever arrives there, also with
 * Back. Without this, Forward would open the account again without a password (D-031).
 * Pass `false` once the person is signing in here. Returns true until the page may be shown.
 */
export function useEndSession(active = true) {
  const { user, isLoading, logout } = useAuth()
  const navigate = useNavigate()
  const ending = Boolean(active && user)

  useEffect(() => {
    if (!ending) return
    logout().catch((err) => {
      // 401 means the session had ended already. Otherwise they are still signed in: say so by going back.
      if (err?.status !== 401) navigate(homePathForRole(user.role), { replace: true })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per arrival
  }, [ending])

  return ending || isLoading
}
