import { clsx } from 'clsx'

// Hairline label, never a filled pill (README §14.1, §14.2). Tone sets the text
// colour only; every tone passes AA as text on surface and paper.
const TONES = {
  neutral: 'text-ink-2',
  accent: 'text-accent',
  warning: 'text-warning',
  danger: 'text-danger',
}

/** A small text label such as a count or a category, e.g. <Badge>Electrical</Badge>. */
export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-sm border border-rule bg-surface px-1.5 py-0.5 text-xs font-medium',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
