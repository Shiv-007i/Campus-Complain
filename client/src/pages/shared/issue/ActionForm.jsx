import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'

// What the note is called in the different schemas; any other error is about another field.
const NOTE_FIELDS = ['note', 'reason', 'feedback']

/**
 * The shape every coordinator action dialog shares (README §4.2): optional fields,
 * a note, an error line and Cancel / submit. `onSubmit(note)` may throw; the message
 * (or the server's first field error) appears under the note, or above the buttons when it
 * is about something else.
 */
export default function ActionForm({
  noteLabel,
  noteHint,
  submitLabel,
  variant = 'primary',
  pending,
  onCancel,
  onSubmit,
  children,
  after,
}) {
  const [note, setNote] = useState('')
  const [error, setError] = useState(null)
  const [otherError, setOtherError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setOtherError(null)
    try {
      await onSubmit(note)
    } catch (err) {
      const fields = Object.entries(err?.fields ?? {})
      const aboutNote = fields.find(([name]) => NOTE_FIELDS.includes(name))
      setError(aboutNote?.[1] ?? null)
      if (aboutNote) return
      setOtherError(fields[0]?.[1] ?? err?.message ?? 'Something went wrong. Please try again.')
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {children}
      <FormField label={noteLabel} hint={noteHint} error={error}>
        {(field) => (
          <Textarea {...field} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        )}
      </FormField>
      {after}
      {otherError && (
        <p role="alert" className="text-sm font-medium text-danger">
          {otherError}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant={variant} loading={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
