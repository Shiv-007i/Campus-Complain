import CountUp from '@/components/motion/CountUp.jsx'
import { clsx } from 'clsx'

/** One figure in the counts row; danger colour only when the number needs attention. */
function Count({ label, value, alert = false, note }) {
  return (
    <div className="px-4 py-4 sm:px-5">
      <dt className="label-caps">{label}</dt>
      <dd
        className={clsx(
          'mt-2 font-display text-5xl leading-none font-medium tracking-tight',
          alert && value > 0 ? 'text-danger' : 'text-ink',
        )}
      >
        <CountUp value={value} />
      </dd>
      {note && <dd className="mt-0.5 text-xs font-medium text-danger">{note}</dd>}
    </div>
  )
}

/** The four coordinator counts from README §13.1, ruled like newspaper columns. */
export default function CoordinatorCounts({ counts }) {
  return (
    <dl className="grid grid-cols-2 divide-y divide-rule border-y border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      <Count
        label="Awaiting verification"
        value={counts.awaitingVerification}
        note={counts.verificationOverdue > 0 ? `${counts.verificationOverdue} past 24 h` : null}
      />
      <Count label="Overdue" value={counts.overdue} alert />
      <Count label="Escalated, not acknowledged" value={counts.escalatedUnacked} alert />
      <Count label="Resolved today" value={counts.resolvedToday} />
    </dl>
  )
}
