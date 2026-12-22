import Dialog from '@/components/ui/Dialog.jsx'
import { TEXT_LIMITS } from '@/domain/constants.js'
import { ackSchema } from '@/domain/schemas.js'
import ActionForm from '@/pages/coordinator/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/coordinator/issue/parseOrThrow.js'

// The highest open escalation is the one to answer first.
function pendingEscalation(issue) {
  return [...(issue.escalations ?? [])].filter((e) => !e.ackAt).sort((a, b) => b.level - a.level)[0]
}

/** Acknowledge an escalation with a note of at least 10 characters (README §6.3). */
export default function AckDialog({ open, issue, onClose, onAck, pending }) {
  return (
    <Dialog open={open} onClose={onClose} title="Acknowledge escalation">
      {open && (
        <ActionForm
          noteLabel="Response note"
          noteHint={`At least ${TEXT_LIMITS.ACK_NOTE_MIN} characters.`}
          submitLabel="Acknowledge"
          pending={pending}
          onCancel={onClose}
          onSubmit={async (note) => {
            const data = throwFirstError(ackSchema.safeParse({ note }))
            const escalation = pendingEscalation(issue)
            if (!escalation) throw new Error('No unacknowledged escalation found.')
            await onAck({ escId: escalation.id, note: data.note })
            onClose()
          }}
        />
      )}
    </Dialog>
  )
}
