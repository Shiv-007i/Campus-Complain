// Temporary index page, so the scaffold has something real to render.
// P1-15 replaces the "/" route with the login page and role redirect (README §13).
export default function StartPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[1200px] flex-col justify-center gap-4 px-6">
      <p className="text-sm tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]">
        {import.meta.env.VITE_INSTITUTION_NAME}
      </p>
      <h1 className="font-display text-5xl leading-[1.15] tracking-tight text-ink">CampusFix</h1>
      <p className="text-lg text-ink-2">Report clearly. Resolve quickly. Improve campus life.</p>
    </main>
  )
}
