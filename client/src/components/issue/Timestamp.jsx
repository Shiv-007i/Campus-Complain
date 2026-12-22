import { formatDateTime, formatRelative } from '@/domain/format.js'

/**
 * Absolute IST time in mono, with the relative time on hover (README §5.3, §13.1).
 * Screen readers always get the relative time, so the element needs no tab stop.
 */
export default function Timestamp({ iso, now = new Date() }) {
  // `now` is when the page opened, so something added since then would look like the future.
  const relative = formatRelative(iso, new Date(iso) > now ? iso : now)
  return (
    <time
      dateTime={iso}
      title={relative}
      className="group inline-flex gap-1 font-mono text-xs text-ink-2"
    >
      {formatDateTime(iso)}
      <span className="sr-only group-hover:not-sr-only">· {relative}</span>
    </time>
  )
}
