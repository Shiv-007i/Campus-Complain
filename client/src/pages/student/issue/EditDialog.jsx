import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { PRIORITIES, PRIORITY_LABEL, TEXT_LIMITS } from '@/domain/constants.js'

const URGENCY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

function EditForm({ issue, onCancel, onSave, pending }) {
  const [draft, setDraft] = useState({
    title: issue.title,
    description: issue.description,
    locationDetail: issue.location.detail ?? '',
    urgency: issue.urgency,
  })
  const [error, setError] = useState(null)
  const change = (key) => (event) => setDraft({ ...draft, [key]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    try {
      await onSave(draft)
    } catch (err) {
      setError(err?.message ?? 'Could not update complaint.')
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <FormField label="Title">
        {(field) => (
          <Input
            {...field}
            value={draft.title}
            maxLength={TEXT_LIMITS.TITLE_MAX}
            onChange={change('title')}
          />
        )}
      </FormField>
      <FormField label="Description">
        {(field) => (
          <Textarea
            {...field}
            rows={4}
            value={draft.description}
            maxLength={TEXT_LIMITS.DESCRIPTION_MAX}
            onChange={change('description')}
          />
        )}
      </FormField>
      <FormField label="Location detail (optional)">
        {(field) => (
          <Input
            {...field}
            value={draft.locationDetail}
            maxLength={TEXT_LIMITS.LOCATION_DETAIL_MAX}
            onChange={change('locationDetail')}
          />
        )}
      </FormField>
      <SegmentedControl
        legend="Suggested urgency"
        name="edit-urgency"
        options={URGENCY_OPTIONS}
        value={draft.urgency}
        onChange={(urgency) => setDraft({ ...draft, urgency })}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

/**
 * Edit a REPORTED complaint (README §7.6). The form mounts each time the dialog
 * opens so the draft starts from the issue's current text; the <dialog> itself stays
 * mounted so the browser can return focus to the button that opened it.
 */
export default function EditDialog({ issue, open, onClose, onSave, pending }) {
  return (
    <Dialog open={open} onClose={onClose} title="Edit complaint">
      {open && <EditForm issue={issue} onCancel={onClose} onSave={onSave} pending={pending} />}
    </Dialog>
  )
}
