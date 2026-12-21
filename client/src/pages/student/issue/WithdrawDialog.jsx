import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'

function WithdrawForm({ onCancel, onWithdraw, pending }) {
  const [note, setNote] = useState('')
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    try {
      await onWithdraw(note.trim() || undefined)
    } catch (err) {
      setError(err?.message ?? 'Could not withdraw complaint.')
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-sm text-ink-2">
        Withdrawing marks this report as closed. You cannot undo this action.
      </p>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <FormField label="Reason (optional)">
        {(field) => (
          <Textarea {...field} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        )}
      </FormField>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" loading={pending}>
          Withdraw report
        </Button>
      </div>
    </form>
  )
}

/** Withdraw a REPORTED complaint with an optional reason (README §4.2). */
export default function WithdrawDialog({ open, onClose, onWithdraw, pending }) {
  return (
    <Dialog open={open} onClose={onClose} title="Withdraw complaint?">
      {open && <WithdrawForm onCancel={onClose} onWithdraw={onWithdraw} pending={pending} />}
    </Dialog>
  )
}
