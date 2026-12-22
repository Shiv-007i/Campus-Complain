import { useEffect, useState } from 'react'
import Button from '@/components/ui/Button.jsx'

const LAST_RELOAD = 'campusfix:crash-reload'
const RETRY_AFTER_MS = 10_000

/**
 * Shown when a page breaks. The usual cause is a tab that was open while the site was
 * updated: the files of its other pages are gone. Loading the address again fixes that,
 * so it happens by itself, but only once, or a real fault would reload for ever.
 */
export default function CrashPage() {
  const [reloading] = useState(
    () => Date.now() - Number(sessionStorage.getItem(LAST_RELOAD) ?? 0) > RETRY_AFTER_MS,
  )
  useEffect(() => {
    if (!reloading) return
    sessionStorage.setItem(LAST_RELOAD, String(Date.now()))
    window.location.reload()
  }, [reloading])

  if (reloading) return <p className="p-6 text-ink-2">Loading…</p>
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-12">
      <p className="mb-8 border-b border-ink pb-3 font-display text-xl font-semibold text-ink">
        CampusFix
      </p>
      <h1 className="font-display text-3xl font-semibold text-ink">This page could not be shown</h1>
      <p className="mt-3 text-ink-2">
        Try again. If it keeps happening, go back to the start page.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Try again</Button>
        <Button variant="secondary" onClick={() => window.location.assign('/')}>
          Go to start page
        </Button>
      </div>
    </main>
  )
}
