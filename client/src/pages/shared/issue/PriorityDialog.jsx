import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import { PRIORITIES, PRIORITY_LABEL, TEXT_LIMITS } from '@/domain/constants.js'
import { formatDateTime } from '@/domain/format.js'
import { changePrioritySchema } from '@/domain/schemas.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

const OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

function PriorityForm({ issue, onClose, onChangePriority, pending }) {
  const [priority, setPriority] = useState(issue.priority)
  const deadline = getResolutionDeadline(issue.verifiedAt, priority)
  return (
    <ActionForm
      noteLabel="Reason for the change"
      noteHint={`At least ${TEXT_LIMITS.PRIORITY_NOTE_MIN} characters. The student sees this.`}
      submitLabel="Change priority"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        if (priority === issue.priority) throw new Error('Choose a different priority.')
        await onChangePriority(throwFirstError(changePrioritySchema.safeParse({ priority, note })))
        onClose()
      }}
    >
      <SegmentedControl
        legend="Final priority"
        name="change-priority"
        options={OPTIONS}
        value={priority}
        onChange={setPriority}
        // Counted from when it was verified, not from now (§5.1).
        hint={`New deadline: ${formatDateTime(deadline.toISOString())} (IST)`}
      />
    </ActionForm>
  )
}

/** Change the final priority after verification; the deadline moves with it (§5.1). */
export default function PriorityDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Change priority">
      {open && <PriorityForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
