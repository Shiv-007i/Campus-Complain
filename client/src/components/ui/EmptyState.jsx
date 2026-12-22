import { clsx } from 'clsx'

/**
 * What a list shows when it has nothing in it (README §11 rule 4): a calm
 * title, one line on why, and the helpful next action as `action`.
 */
export default function EmptyState({ icon: Icon, title, children, action, className }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center gap-3 rounded-md border border-dashed border-rule-strong px-6 py-10 text-center',
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-8 text-ink-3" />}
      <p className="font-display text-xl font-semibold text-ink">{title}</p>
      {children && <p className="max-w-prose text-ink-2">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
