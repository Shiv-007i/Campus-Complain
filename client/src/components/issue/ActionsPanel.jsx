import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import EscalationPanel from '@/components/issue/EscalationPanel.jsx'
import Button from '@/components/ui/Button.jsx'
import { ACTION } from '@/domain/constants.js'
import { getAvailableActions } from '@/domain/lifecycle.js'

// Button text and style for each action (README §13.1). Comment and Escalate
// have their own places (comments thread, EscalationPanel), so they are not here.
const ACTION_BUTTON = {
  [ACTION.ACKNOWLEDGE_ESCALATION]: { label: 'Answer', variant: 'primary' },
  [ACTION.CONFIRM_FIX]: { label: "Yes, it's fixed", variant: 'primary' },
  [ACTION.REOPEN]: { label: 'Not fixed', variant: 'secondary' },
  [ACTION.EDIT]: { label: 'Edit report', variant: 'secondary' },
  [ACTION.WITHDRAW]: { label: 'Withdraw report', variant: 'secondary' },
  [ACTION.VERIFY]: { label: 'Verify', variant: 'primary' },
  [ACTION.REJECT]: { label: 'Reject', variant: 'secondary' },
  [ACTION.ASSIGN]: { label: 'Assign staff', variant: 'primary' },
  [ACTION.START]: { label: 'Start work', variant: 'primary' },
  [ACTION.REASSIGN]: { label: 'Reassign', variant: 'secondary' },
  [ACTION.RESOLVE]: { label: 'Mark resolved', variant: 'primary' },
  [ACTION.CHANGE_PRIORITY]: { label: 'Change priority', variant: 'secondary' },
  [ACTION.ASK_ADMIN]: { label: 'Ask admin for help', variant: 'secondary' },
  [ACTION.ME_TOO]: { label: 'Me too', variant: 'secondary' },
}

/**
 * Shows only what getAvailableActions() returns (README §13.1), plus the
 * escalation part (§6.4). `onAction(action)` is wired up in P1-20/P1-21.
 */
export default function ActionsPanel({ issue, viewer, now = new Date(), onAction }) {
  const available = getAvailableActions(issue, viewer, now)
  const canAskAgain =
    available.includes(ACTION.ESCALATE) || available.includes(ACTION.APPLY_TO_ADMIN)
  // In the order above, so the main action always comes first.
  const buttons = Object.keys(ACTION_BUTTON).filter((action) => available.includes(action))
  return (
    <section aria-labelledby="actions-heading" className="panel p-5 sm:p-6">
      <h2 id="actions-heading" className="label-caps">
        Actions
      </h2>
      {buttons.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-3">
          {buttons.map((action) => {
            const isMeToo = action === ACTION.ME_TOO
            const added = isMeToo && issue.viewerAffected
            return (
              <Button
                key={action}
                variant={added ? 'primary' : ACTION_BUTTON[action].variant}
                aria-pressed={isMeToo ? Boolean(added) : undefined}
                onClick={() => onAction?.(action)}
              >
                {added && <Check aria-hidden="true" className="size-4" />}
                {ACTION_BUTTON[action].label}
              </Button>
            )
          })}
        </div>
      ) : canAskAgain ? null : (
        <p className="mt-2 text-ink-2">
          Nothing needs your action right now. You will be notified when the status changes.
        </p>
      )}
      <div
        className={clsx(
          'mt-4 has-[>:empty]:hidden',
          (buttons.length > 0 || !canAskAgain) && 'border-t border-rule pt-4',
        )}
      >
        <EscalationPanel
          issue={issue}
          viewer={viewer}
          now={now}
          onEscalate={() => onAction?.(ACTION.ESCALATE)}
          onApply={() => onAction?.(ACTION.APPLY_TO_ADMIN)}
        />
      </div>
    </section>
  )
}
