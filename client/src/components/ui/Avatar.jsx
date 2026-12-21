import { clsx } from 'clsx'

/** Initials in a circle; circles are reserved for avatars (README §14.4). */
export default function Avatar({ name, className }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-ink',
        className,
      )}
    >
      {initials}
    </span>
  )
}
