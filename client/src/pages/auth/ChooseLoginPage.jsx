import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { LOGIN_PATH } from '@/app/routes.js'
import InkUnderline from '@/components/motion/InkUnderline.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import LoginDateline from '@/pages/auth/LoginDateline.jsx'
import SignedInPanel from '@/pages/auth/SignedInPanel.jsx'
import RouteLoading from '@/pages/system/RouteLoading.jsx'
import { LOGIN_ROLES } from '@/pages/auth/loginRoles.js'

/** Welcome page: people say who they are, then sign in on that role's own page. */
export default function ChooseLoginPage() {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <RouteLoading />

  return (
    <main className="mx-auto flex min-h-dvh max-w-content flex-col justify-center px-6 py-10 sm:px-10">
      <Reveal stagger={0.09}>
        <LoginDateline />
        <h1 className="mt-8 font-display text-5xl font-semibold text-ink">CampusFix</h1>
        <p className="mt-4 font-display text-xl leading-snug text-ink-2 sm:text-2xl">
          Report clearly. Resolve <InkUnderline active>quickly.</InkUnderline>
        </p>
        {user && <SignedInPanel user={user} />}
        <h2 className="mt-12 font-display text-2xl font-semibold text-ink">
          {user ? 'Use another account' : 'Who is signing in?'}
        </h2>
        {user && <p className="mt-1 text-ink-2">Choosing one signs you out first.</p>}
      </Reveal>

      <Reveal as="ul" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(LOGIN_ROLES).map(([role, { name, summary, Icon, accent }]) => (
          <li key={role}>
            <Link
              to={LOGIN_PATH[role]}
              state={user ? { signOut: true } : location.state}
              // Every accent class inside the card, and its focus ring, takes this role's colour.
              style={{ '--color-accent': accent }}
              className="panel lift group flex h-full gap-4 p-5 lg:flex-col lg:p-6"
            >
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-display text-xl font-semibold text-ink">{name}</span>
                <span className="mt-2 text-sm text-ink-2">{summary}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-accent">
                  Sign in
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1"
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </Reveal>
    </main>
  )
}
