import Dialog from '@/components/ui/Dialog.jsx'
import { ISSUE_STATUS as S } from '@/domain/constants.js'
import ActionForm from '@/pages/coordinator/issue/ActionForm.jsx'

/** Mark an ASSIGNED issue IN_PROGRESS, acting for staff in the demo (§4.2, §22.4). */
export default function StartDialog({ open, onClose, onTransition, pending }) {
  return (
    <Dialog open={open} onClose={onClose} title="Start work">
      {open && (
        <ActionForm
          noteLabel="Progress note (optional)"
          submitLabel="Mark in progress"
          pending={pending}
          onCancel={onClose}
          onSubmit={async (note) => {
            await onTransition({ to: S.IN_PROGRESS, note: note.trim() || undefined })
            onClose()
          }}
        />
      )}
    </Dialog>
  )
}
