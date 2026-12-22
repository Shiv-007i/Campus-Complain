import { useNavigate } from 'react-router'
import { LOGIN_PATH, ROUTES, homePathForRole } from '@/app/routes.js'
import Button from '@/components/ui/Button.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { useRoleTheme } from '@/hooks/useRoleTheme.js'

export default function ForbiddenPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  useRoleTheme(user?.role)

  // Signed-in people are sent home from any login page, so end the session first.
  const switchAccount = () =>
    user ? navigate(LOGIN_PATH[user.role], { state: { signOut: true } }) : navigate(ROUTES.LOGIN)

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-12">
      <p className="mb-8 border-b border-ink pb-3 font-display text-xl font-semibold text-ink">
        CampusFix
      </p>
      <p className="label-caps">Error 403</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Access restricted</h1>
      <p className="mt-3 text-ink-2">
        Your account does not have permission to open this page. Return to your dashboard, or sign
        out to use a different account.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to={user ? homePathForRole(user.role) : ROUTES.LOGIN}>
          Go to dashboard
        </ButtonLink>
        <Button variant="secondary" onClick={switchAccount}>
          {user ? 'Sign out' : 'Sign in'}
        </Button>
      </div>
    </main>
  )
}
