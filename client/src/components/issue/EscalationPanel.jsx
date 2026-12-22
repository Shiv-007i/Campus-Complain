import { Flag } from 'lucide-react'
import Button from '@/components/ui/Button.jsx'
import { ESCALATION } from '@/domain/constants.js'
import { getEscalationEligibility } from '@/domain/escalation.js'
import { formatRelative, formatShortDateTime } from '@/domain/format.js'

const LEVEL_TARGET = { 1: 'the coordinator', 2: 'Admin' }

/**
 * The escalation part of the Actions panel (README §6.4).
 * Eligibility comes only from domain/escalation.js:
 * - eligible: the Escalate button;
 * - can become eligible: a muted "available on …" line;
 * - never: nothing, or "Escalated to Admin" once level 2 is reached.
 */
export default function EscalationPanel({ issue, viewer, now = new Date(), onEscalate }) {
  const { eligible, availableAt } = getEscalationEligibility(issue, viewer, now)
  const level = issue.escalationLevel ?? 0

  return (
    <div className="flex flex-col gap-2 empty:hidden">
      {level > 0 && (
        <p className="inline-flex items-center gap-1.5 text-sm text-ink">
          <Flag aria-hidden="true" className="size-4 text-danger" />
          Escalated to {LEVEL_TARGET[level]}
          {issue.lastEscalatedAt && (
            <span className="text-ink-2"> · {formatRelative(issue.lastEscalatedAt, now)}</span>
          )}
        </p>
      )}
      {eligible && (
        <Button variant="secondary" onClick={onEscalate}>
          <Flag aria-hidden="true" className="size-4" />
          Escalate to {LEVEL_TARGET[level + 1]}
        </Button>
      )}
      {!eligible && availableAt && level < ESCALATION.MAX_LEVEL && (
        <p className="text-sm text-ink-2">
          Escalation becomes available on {formatShortDateTime(availableAt)} if this is still
          unresolved.
        </p>
      )}
    </div>
  )
}
