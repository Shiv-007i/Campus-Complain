import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-12">
      <p className="mb-8 border-b border-ink pb-3 font-display text-xl font-semibold text-ink">
        CampusFix
      </p>
      <p className="label-caps">Error 404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mt-3 text-ink-2">
        The address you opened does not match any page in CampusFix. Check the link or return to
        your dashboard.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
        >
          Return home
        </Link>
      </div>
    </main>
  )
}
