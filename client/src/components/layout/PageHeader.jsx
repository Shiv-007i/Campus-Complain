import InkUnderline from '@/components/motion/InkUnderline.jsx'

/**
 * Shared editorial page header (README §14.3, §14.6). A text title gets a pen
 * underline that draws itself when the page opens (D-017).
 */
export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="flex flex-col gap-4 border-b border-rule pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="label-caps">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">
          {typeof title === 'string' ? <InkUnderline drawOnMount>{title}</InkUnderline> : title}
        </h1>
        {subtitle && <p className="mt-3 max-w-prose text-sm text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
