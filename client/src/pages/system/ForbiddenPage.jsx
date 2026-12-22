import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'

export default function ForbiddenPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-12">
      <p className="mb-8 border-b border-ink pb-3 font-display text-xl font-semibold text-ink">
        CampusFix
      </p>
      <p className="label-caps">Error 403</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Access restricted</h1>
      <p className="mt-3 text-ink-2">
        Your account does not have permission to open this page. Return to your dashboard or sign in
        with a different account.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
        >
          Go to dashboard
        </Link>
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex min-h-11 items-center rounded-sm border border-rule-strong bg-surface px-4 font-medium text-ink hover:bg-surface-2"
        >
          Sign in
        </Link>
      </div>
    </main>
  )
}
