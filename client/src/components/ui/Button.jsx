import { clsx } from 'clsx'
import { LoaderCircle } from 'lucide-react'
import RollText from '@/components/motion/RollText.jsx'
import TraceOutline from '@/components/motion/TraceOutline.jsx'

// README §14.6: primary, secondary, ghost and danger; sizes sm and md; a loading state.
const VARIANTS = {
  primary: 'border-accent bg-accent text-accent-ink hover:bg-accent/90',
  secondary: 'border-rule-strong bg-surface text-ink hover:bg-surface-2',
  ghost: 'border-transparent bg-transparent text-accent hover:bg-surface-2',
  danger:
    'border-danger bg-danger text-accent-ink hover:bg-danger/90 [--trace-color:var(--color-danger)]',
}

// md is 44 px tall to meet the touch-target rule (§14.5); sm is for dense desktop tables.
const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-base',
}

/**
 * A real <button>. While `loading`, it is disabled and announces itself as busy.
 * Hover or focus draws an outline round it and rolls a text label letter by
 * letter (D-017); pressing shrinks it slightly.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'trace-trigger roll-trigger inline-flex items-center justify-center gap-2 rounded-sm border font-medium',
        'transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]',
        'disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {typeof children === 'string' ? <RollText>{children}</RollText> : children}
      <TraceOutline />
    </button>
  )
}
