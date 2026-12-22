import { Flag, PenLine } from 'lucide-react'
import Button from '@/components/ui/Button.jsx'
import { isReporter } from '@/domain/actors.js'
import { ESCALATION } from '@/domain/constants.js'
import { getEscalationEligibility, isWaitingForAdmin } from '@/domain/escalation.js'
import { formatShortDateTime } from '@/domain/format.js'

const times = (n) => (n === 1 ? 'once' : `${n} times`)

/**
 * The escalation part of the Actions panel (README §6.4, D-028): how many chances are
 * used, and what the student can do now or when. Every rule comes from domain/escalation.js.
 */
export default function EscalationPanel({ issue, viewer, now = new Date(), onEscalate, onApply }) {
  const { eligible, canApply, availableAt } = getEscalationEligibility(issue, viewer, now)
  const used = issue.escalationLevel ?? 0

  return (
    <div className="flex flex-col gap-3 empty:hidden">
      {used > 0 && (
        <p className="flex items-start gap-1.5 text-sm text-ink">
          <Flag aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
          <span>
            <span className="font-medium">Severity {used}.</span>{' '}
            {isReporter(issue, viewer) ? 'You have' : 'The student has'} asked again {times(used)}.
          </span>
        </p>
      )}
      {isWaitingForAdmin(issue) && (
        <p className="text-sm font-medium text-warning">Waiting for an answer from the admin.</p>
      )}
      {canApply && (
        <p className="text-sm text-ink-2">
          The coordinator has had {ESCALATION.CHANCES} chances. You decide what happens next.
        </p>
      )}
      {(eligible || canApply) && (
        <div className="flex flex-wrap gap-3">
          {eligible && (
            <Button variant="secondary" onClick={onEscalate}>
              <Flag aria-hidden="true" className="size-4" />
              Remind the coordinator
            </Button>
          )}
          {canApply && (
            <Button variant="secondary" onClick={onApply}>
              <PenLine aria-hidden="true" className="size-4" />
              Write to the admin
            </Button>
          )}
        </div>
      )}
      {!eligible && availableAt && (
        <p className="text-sm text-ink-2">
          If this is still not solved, you can remind the coordinator after{' '}
          {formatShortDateTime(availableAt)}.
        </p>
      )}
    </div>
  )
}
