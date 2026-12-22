import { clsx } from 'clsx'
import { Link } from 'react-router'
import RollText from '@/components/motion/RollText.jsx'

const VARIANTS = {
  primary: 'border-accent bg-accent text-accent-ink hover:bg-accent/90',
  secondary: 'border-rule-strong bg-surface text-ink hover:bg-surface-2',
}

/** A link that looks like a Button. `href` makes a plain link, for downloads. */
export default function ButtonLink({ to, href, variant = 'primary', Icon, className, children }) {
  const Tag = href ? 'a' : Link
  return (
    <Tag
      {...(href ? { href } : { to })}
      className={clsx(
        'pop roll-trigger inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 font-medium',
        VARIANTS[variant],
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-4" />}
      {variant === 'primary' ? <RollText>{children}</RollText> : children}
    </Tag>
  )
}
