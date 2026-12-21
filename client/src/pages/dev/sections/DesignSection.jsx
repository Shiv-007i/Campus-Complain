/** One titled block of the /_design sheet, separated by a hairline rule (README §14.1). */
export default function DesignSection({ id, title, intro, children }) {
  return (
    <section aria-labelledby={id} className="border-t border-rule pt-8">
      <h2 id={id} className="font-display text-2xl font-semibold text-ink">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-prose text-ink-2">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}
