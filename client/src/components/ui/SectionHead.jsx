/** The title of a panel section, with an optional link or button on the right. */
export default function SectionHead({ id, title, children }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
      <h2 id={id} className="font-display text-xl font-semibold text-ink">
        {title}
      </h2>
      {children}
    </div>
  )
}
