import { clsx } from 'clsx'
import { Link } from 'react-router'
import RollText from '@/components/motion/RollText.jsx'
import TraceOutline from '@/components/motion/TraceOutline.jsx'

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
        'trace-trigger roll-trigger inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 font-medium',
        'transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]',
        VARIANTS[variant],
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-4" />}
      <RollText>{children}</RollText>
      <TraceOutline />
    </Tag>
  )
}
