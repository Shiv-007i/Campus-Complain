import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import { ADMIN_DECISION_LABEL, ESCALATION_KIND as K, TEXT_LIMITS } from '@/domain/constants.js'
import { nextToAnswer } from '@/domain/escalation.js'
import { ackSchema, adminDecisionSchema } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

const DECISIONS = Object.entries(ADMIN_DECISION_LABEL).map(([value, label]) => ({ value, label }))
const TITLE = {
  [K.REMINDER]: 'Answer the student’s reminder',
  [K.STUDENT_APPLICATION]: 'Answer the student’s application',
  [K.COORDINATOR_REQUEST]: 'Answer the coordinator',
}

function AckForm({ message, onClose, onAck, pending }) {
  const [decision, setDecision] = useState('')
  const isRequest = message.kind === K.COORDINATOR_REQUEST
  return (
    <ActionForm
      noteLabel="Your answer"
      noteHint={`At least ${TEXT_LIMITS.ACK_NOTE_MIN} characters. Say what happens next.`}
      submitLabel="Send answer"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        const data = throwFirstError(
          isRequest
            ? adminDecisionSchema.safeParse({ note, decision })
            : ackSchema.safeParse({ note }),
        )
        await onAck({ escId: message.id, ...data })
        onClose()
      }}
    >
      <blockquote className="max-h-40 overflow-y-auto rounded-sm bg-surface-2 px-4 py-3 whitespace-pre-line text-ink">
        {message.reason}
      </blockquote>
      {isRequest && (
        <SegmentedControl
          legend="Decision"
          name="decision"
          options={DECISIONS}
          value={decision}
          onChange={setDecision}
        />
      )}
    </ActionForm>
  )
}

/** Answers the next waiting reminder, application or request (README §6.3, D-028). */
export default function AckDialog({ open, issue, viewer, onClose, ...props }) {
  const message = nextToAnswer(issue, viewer)
  return (
    <Dialog open={open} onClose={onClose} title={TITLE[message?.kind] ?? 'Answer'}>
      {open && message && <AckForm message={message} onClose={onClose} {...props} />}
    </Dialog>
  )
}
