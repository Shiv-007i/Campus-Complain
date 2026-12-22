import { clsx } from 'clsx'
import { LoaderCircle } from 'lucide-react'
import RollText from '@/components/motion/RollText.jsx'

// README §14.6: primary, secondary, ghost and danger; sizes sm and md; a loading state.
const VARIANTS = {
  primary: 'border-accent bg-accent text-accent-ink hover:bg-accent/90',
  secondary: 'border-rule-strong bg-surface text-ink hover:bg-surface-2',
  ghost: 'border-transparent bg-transparent text-accent hover:bg-surface-2',
  danger: 'border-danger bg-danger text-accent-ink hover:bg-danger/90',
}

// md is 44 px tall to meet the touch-target rule (§14.5); sm is for dense desktop tables.
const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-base',
}

/**
 * A real <button>. While `loading`, it ignores clicks and announces itself as busy.
 * On hover or focus it grows a little and a primary label rolls letter by letter; pressing
 * it dips and springs back (D-017, D-026).
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className,
  onClick,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      // Not `disabled` while loading: that would throw the keyboard focus back to the page top.
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      className={clsx(
        'pop roll-trigger inline-flex items-center justify-center gap-2 rounded-sm border font-medium',
        'disabled:cursor-not-allowed disabled:opacity-55',
        'aria-disabled:cursor-not-allowed aria-disabled:opacity-55',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {variant === 'primary' && typeof children === 'string' ? (
        <RollText>{children}</RollText>
      ) : (
        children
      )}
    </button>
  )
}
