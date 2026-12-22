import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import {
  ESCALATION_KIND as K,
  ISSUE_STATUS as S,
  PHOTO_LIMITS,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { ESCALATION_SCHEMAS, toFieldErrors } from '@/domain/schemas.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

const PARTS = [
  ['reason', 'What happened?', 'Describe the problem and since when it exists.'],
  ['tried', 'What was already tried?', 'For example: two visits, but the leak came back.'],
  ['wanted', 'What do you want the admin to do?', 'Be clear and polite.'],
]
const EMPTY = { reason: '', tried: '', wanted: '' }

function ApplicationForm({ issue, onClose, onSend, pending }) {
  const [draft, setDraft] = useState(EMPTY)
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState(null)

  const addPhoto = async ([file]) => {
    if (!file) return
    const usable = PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
    setPhotos([usable ? await downscaleImage(file) : file])
  }

  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setFailure(null)
    const parsed = ESCALATION_SCHEMAS[K.STUDENT_APPLICATION].safeParse({
      ...draft,
      photo: photos[0],
    })
    const problems = parsed.success ? {} : toFieldErrors(parsed.error)
    setErrors(problems)
    if (!parsed.success) {
      form.elements[Object.keys(problems)[0]]?.focus()
      return
    }
    try {
      await onSend({ kind: K.STUDENT_APPLICATION, ...parsed.data })
      onClose()
    } catch (err) {
      setErrors(err?.fields ?? {})
      setFailure(err?.message ?? 'Could not send the application.')
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <p className="text-sm text-ink-2">
        Only the admin can read this. The coordinator sees that you wrote, but not what you wrote.
        {issue.status === S.RESOLVED && ' The job also goes back to the staff as not fixed.'}
      </p>
      {PARTS.map(([name, label, hint]) => (
        <FormField
          key={name}
          label={label}
          hint={`${hint} At least ${TEXT_LIMITS.ESCALATION_REASON_MIN} characters.`}
          error={errors[name]}
        >
          {(field) => (
            <Textarea
              {...field}
              name={name}
              rows={3}
              value={draft[name]}
              onChange={(e) => {
                setDraft({ ...draft, [name]: e.target.value })
                setErrors({ ...errors, [name]: undefined })
              }}
            />
          )}
        </FormField>
      ))}
      <FileDrop
        label="Photo (optional)"
        hint="JPG, PNG or WebP, up to 5 MB."
        accept={PHOTO_LIMITS.TYPES}
        maxFiles={1}
        files={photos}
        onAdd={addPhoto}
        onRemove={() => setPhotos([])}
        error={errors.photo}
      />
      {failure && (
        <p role="alert" className="text-sm font-medium text-danger">
          {failure}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          Send to the admin
        </Button>
      </div>
    </form>
  )
}

/** The written application to the admin, once the coordinator's chances are used (D-028). */
export default function ApplicationDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Write to the admin">
      {open && <ApplicationForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
