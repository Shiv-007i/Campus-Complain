import { clsx } from 'clsx'
import { CircleCheck, CircleMinus, Clock, OctagonAlert, TriangleAlert } from 'lucide-react'
import { DEADLINE_STATE as D } from '@/domain/constants.js'
import { getDeadlineInfo } from '@/domain/sla.js'

// Every state has an icon and a text label, never colour alone (README §5.2).
const STATE_STYLE = {
  [D.ON_TRACK]: { Icon: Clock, className: 'text-ink-2' },
  [D.DUE_SOON]: { Icon: TriangleAlert, className: 'font-medium text-warning' },
  [D.OVERDUE]: { Icon: OctagonAlert, className: 'font-semibold text-danger' },
  [D.MET]: { Icon: CircleCheck, className: 'text-ink-3' },
  [D.MISSED]: { Icon: CircleMinus, className: 'text-ink-3' },
}

/**
 * The deadline state of an issue, computed by domain/sla.js (never stored, §12.2).
 * Renders nothing for issues with no deadline (Rejected, Withdrawn).
 */
export default function DeadlineMeter({ issue, now = new Date(), className }) {
  const info = getDeadlineInfo(issue, now)
  if (!info) return null
  const { Icon, className: stateClass } = STATE_STYLE[info.state]
  return (
    <span className={clsx('inline-flex items-start gap-1.5 text-sm', stateClass, className)}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        {info.clockLabel && (
          <span className="font-normal text-ink-2">
            {info.clockLabel}
            {'\u00a0· '}
          </span>
        )}
        <span className="whitespace-nowrap">{info.label}</span>
      </span>
    </span>
  )
}
