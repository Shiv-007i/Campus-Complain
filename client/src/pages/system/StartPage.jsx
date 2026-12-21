// Temporary index page, so the scaffold has something real to render.
// P1-15 replaces the "/" route with the login page and role redirect (README §13).
export default function StartPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-content flex-col justify-center gap-4 px-6">
      <p className="label-caps">{import.meta.env.VITE_INSTITUTION_NAME}</p>
      <h1 className="font-display text-4xl text-ink">CampusFix</h1>
      <p className="text-lg text-ink-2">Report clearly. Resolve quickly. Improve campus life.</p>
    </main>
  )
}
