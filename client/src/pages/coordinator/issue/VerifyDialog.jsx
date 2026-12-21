import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import {
  ACTION,
  ISSUE_STATUS as S,
  PRIORITIES,
  PRIORITY,
  PRIORITY_LABEL,
} from '@/domain/constants.js'
import { formatDateTime } from '@/domain/format.js'
import { TRANSITION_SCHEMAS } from '@/domain/schemas.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import ActionForm from '@/pages/coordinator/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/coordinator/issue/parseOrThrow.js'

const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

function VerifyForm({ issue, onClose, onTransition, pending }) {
  // The student's urgency is only a suggestion; it is where the picker starts (§5.1).
  const [priority, setPriority] = useState(issue.urgency ?? PRIORITY.MEDIUM)
  // Verifying starts the clock now, so the deadline shown is now + window (§5.1).
  const deadline = getResolutionDeadline(new Date().toISOString(), priority)

  return (
    <ActionForm
      noteLabel="Verification note (optional)"
      submitLabel="Verify issue"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        const data = throwFirstError(
          TRANSITION_SCHEMAS[ACTION.VERIFY].safeParse({ priority, note: note.trim() || undefined }),
        )
        await onTransition({ to: S.VERIFIED, priority: data.priority, note: data.note })
        onClose()
      }}
    >
      <SegmentedControl
        legend="Final priority"
        name="verify-priority"
        options={PRIORITY_OPTIONS}
        value={priority}
        onChange={setPriority}
        hint={`Computed deadline: ${formatDateTime(deadline.toISOString())} (IST)`}
      />
    </ActionForm>
  )
}

/** Verify a REPORTED issue and set its final priority, which sets the deadline (§4.2). */
export default function VerifyDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Verify issue and set priority">
      {open && <VerifyForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
