import RiseText from '@/components/motion/RiseText.jsx'

/**
 * Shared editorial page header (README §14.3, §14.6).
 */
export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="label-caps">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-3xl font-normal text-balance text-ink sm:text-4xl">
          <RiseText>{title}</RiseText>
        </h1>
        {subtitle && <p className="mt-2 max-w-prose text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
