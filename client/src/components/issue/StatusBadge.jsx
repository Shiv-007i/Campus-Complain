import { clsx } from 'clsx'
import { ISSUE_STATUS as S, STATUS_LABEL } from '@/domain/constants.js'

// Each status gets a small marker shape plus a text label, never colour alone (README §14.2).
// Closed, Rejected and Withdrawn are muted: grey marker, ink-2 text (D-007).
const STATUS_MARK = {
  [S.REPORTED]: { shape: 'outline', color: 'text-status-reported' },
  [S.VERIFIED]: { shape: 'filled', color: 'text-status-verified' },
  [S.ASSIGNED]: { shape: 'filled', color: 'text-status-assigned' },
  [S.IN_PROGRESS]: { shape: 'half', color: 'text-status-in-progress' },
  [S.RESOLVED]: { shape: 'check', color: 'text-status-resolved' },
  [S.CLOSED]: { shape: 'check', color: 'text-status-closed', muted: true },
  [S.REJECTED]: { shape: 'strike', color: 'text-status-rejected', muted: true },
  [S.WITHDRAWN]: { shape: 'strike', color: 'text-status-withdrawn', muted: true },
}

/** A 10 px marker drawn in currentColor. */
function Marker({ shape }) {
  const square = <rect x="1" y="1" width="8" height="8" fill="none" stroke="currentColor" />
  return (
    <svg viewBox="0 0 10 10" className="size-2.5 shrink-0" strokeWidth="1.5" aria-hidden="true">
      {shape === 'outline' && square}
      {shape === 'filled' && <rect x="1" y="1" width="8" height="8" fill="currentColor" />}
      {shape === 'half' && (
        <>
          {square}
          <rect x="1" y="5" width="8" height="4" fill="currentColor" />
        </>
      )}
      {shape === 'check' && (
        <path d="M1.5 5.5 4 8l4.5-6" fill="none" stroke="currentColor" strokeWidth="1.75" />
      )}
      {shape === 'strike' && (
        <>
          {square}
          <path d="M1 9 9 1" stroke="currentColor" />
        </>
      )}
    </svg>
  )
}

/** The status of an issue as marker + label (README §14.2). */
export default function StatusBadge({ status, className }) {
  const mark = STATUS_MARK[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-2.5 py-0.5 text-sm',
        mark.muted ? 'text-ink-2' : 'text-ink',
        className,
      )}
    >
      <span className={mark.color}>
        <Marker shape={mark.shape} />
      </span>
      {STATUS_LABEL[status]}
    </span>
  )
}
