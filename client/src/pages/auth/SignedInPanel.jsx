import { ArrowRight } from 'lucide-react'
import { homePathForRole } from '@/app/routes.js'
import Avatar from '@/components/ui/Avatar.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import { LOGIN_ROLES } from '@/pages/auth/loginRoles.js'

/**
 * On the start page for someone who is still signed in. They go on with a click instead of
 * being sent on, so the browser's Back button has this page to return to (D-029).
 */
export default function SignedInPanel({ user }) {
  return (
    <section
      aria-label="Signed in"
      style={{ '--color-accent': LOGIN_ROLES[user.role].accent }}
      className="panel mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex items-center gap-4">
        <Avatar name={user.name} className="size-12 text-base" />
        <div>
          <p className="font-display text-xl font-semibold text-ink">{user.name}</p>
          <p className="text-sm text-ink-2">
            Signed in as {LOGIN_ROLES[user.role].name.toLowerCase()} · {user.identifier}
          </p>
        </div>
      </div>
      <ButtonLink to={homePathForRole(user.role)} Icon={ArrowRight} className="justify-center">
        Continue
      </ButtonLink>
    </section>
  )
}
