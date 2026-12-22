import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Select from '@/components/ui/Select.jsx'
import { ADMIN_NEED_LABEL, ESCALATION_KIND as K, TEXT_LIMITS } from '@/domain/constants.js'
import { ESCALATION_SCHEMAS } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

const NEEDS = Object.entries(ADMIN_NEED_LABEL).map(([value, label]) => ({ value, label }))

function AskAdminForm({ onClose, onAsk, pending }) {
  const [need, setNeed] = useState('')
  return (
    <ActionForm
      noteLabel="Explain why"
      noteHint={`At least ${TEXT_LIMITS.ESCALATION_REASON_MIN} characters. The student does not see this text.`}
      submitLabel="Ask the admin"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (reason) => {
        const data = throwFirstError(
          ESCALATION_SCHEMAS[K.COORDINATOR_REQUEST].safeParse({ need, reason }),
        )
        await onAsk({ kind: K.COORDINATOR_REQUEST, ...data })
        onClose()
      }}
    >
      <p className="text-sm text-ink-2">
        For things beyond your own power. The deadline keeps running while the admin decides.
      </p>
      <FormField label="What do you need?">
        {(field) => (
          <Select
            {...field}
            value={need}
            placeholder="Choose one"
            options={NEEDS}
            onChange={(e) => setNeed(e.target.value)}
          />
        )}
      </FormField>
    </ActionForm>
  )
}

/** A coordinator asks the admin for money, permission or another department (D-028). */
export default function AskAdminDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Ask the admin for help">
      {open && <AskAdminForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
