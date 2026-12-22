import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { LOGIN_PATH } from '@/app/routes.js'
import InkUnderline from '@/components/motion/InkUnderline.jsx'
import RiseText from '@/components/motion/RiseText.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import { useEndSession } from '@/hooks/useEndSession.js'
import LoginDateline from '@/pages/auth/LoginDateline.jsx'
import RouteLoading from '@/pages/system/RouteLoading.jsx'
import { LOGIN_ROLES } from '@/pages/auth/loginRoles.js'

/** Welcome page: people say who they are, then sign in on that role's own page. */
export default function ChooseLoginPage() {
  const notReady = useEndSession()
  const location = useLocation()
  if (notReady) return <RouteLoading />

  return (
    <main className="sunrise min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-content flex-col justify-center px-6 py-10 sm:px-10">
        <LoginDateline />
        <h1 className="mt-10 font-display text-6xl font-normal">
          <RiseText by="letter">CampusFix</RiseText>
        </h1>
        <Reveal stagger={0.09}>
          <p className="mt-8 font-display text-xl leading-snug text-night-ink-2 sm:mt-14 sm:text-2xl">
            Report clearly. Resolve <InkUnderline active>quickly.</InkUnderline>
          </p>
          <h2 className="mt-10 text-lg font-medium">Who is signing in?</h2>
        </Reveal>

        <Reveal as="ul" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(LOGIN_ROLES).map(([role, { name, summary, Icon, accent }]) => (
            <li key={role}>
              <Link
                to={LOGIN_PATH[role]}
                state={location.state}
                // Every accent class inside the card, and its focus ring, takes this role's colour.
                style={{ '--color-accent': accent }}
                className="panel lift group flex h-full gap-4 p-5 lg:flex-col lg:p-6"
              >
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="font-display text-xl font-normal text-ink">{name}</span>
                  <span className="mt-2 text-sm text-ink-2">{summary}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-accent">
                    Sign in
                    <ArrowRight aria-hidden="true" className="nudge size-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </main>
  )
}
