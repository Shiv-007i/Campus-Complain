import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import {
  ACTION,
  ESCALATION,
  ESCALATION_KIND,
  PHOTO_LIMITS,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { ESCALATION_SCHEMAS, TRANSITION_SCHEMAS, toFieldErrors } from '@/domain/schemas.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

export default function StudentResolutionDialogs({
  issue,
  activeDialog,
  onClose,
  onEscalate,
  onReopen,
  pending,
}) {
  const [reason, setReason] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState(null)
  const [photoError, setPhotoError] = useState(null)

  const resetAndClose = () => {
    setReason('')
    setPhotos([])
    setPhotoError(null)
    setError(null)
    onClose()
  }

  const submitEscalate = async (event) => {
    event.preventDefault()
    const parsed = ESCALATION_SCHEMAS[ESCALATION_KIND.REMINDER].safeParse({ reason })
    if (!parsed.success) {
      setError(toFieldErrors(parsed.error).reason)
      return
    }
    setError(null)
    try {
      await onEscalate(parsed.data.reason)
      resetAndClose()
    } catch (err) {
      setError(err?.fields?.reason ?? err?.message ?? 'Could not send the reminder.')
    }
  }

  const submitReopen = async (event) => {
    event.preventDefault()
    const parsed = TRANSITION_SCHEMAS[ACTION.REOPEN].safeParse({
      note: reason,
      photo: photos[0],
    })
    if (!parsed.success) {
      const fields = toFieldErrors(parsed.error)
      setError(fields.note ?? null)
      setPhotoError(fields.photo ?? null)
      return
    }
    setError(null)
    try {
      await onReopen({ note: parsed.data.note, photo: parsed.data.photo })
      resetAndClose()
    } catch (err) {
      setError(err?.message ?? 'Could not reopen issue.')
    }
  }

  const handleReopenAddPhotos = async (added) => {
    const file = added[0]
    if (!file) return
    const processed =
      PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
        ? await downscaleImage(file)
        : file
    setPhotos([processed])
    setPhotoError(null)
  }

  return (
    <>
      <Dialog
        open={activeDialog === ACTION.ESCALATE}
        onClose={resetAndClose}
        title="Remind the coordinator"
      >
        <form onSubmit={submitEscalate} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-ink-2">
            This is reminder {(issue.escalationLevel ?? 0) + 1}. The coordinator gets 48 hours to
            solve it. If that does not help either, you can remind them again
            {(issue.escalationLevel ?? 0) + 1 >= ESCALATION.CHANCES && ' or write to the admin'}.
          </p>
          <FormField
            label="What is still wrong?"
            hint={`At least ${TEXT_LIMITS.ESCALATION_REASON_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe how things are now..."
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Send reminder
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={activeDialog === ACTION.REOPEN} onClose={resetAndClose} title="Not fixed">
        <form onSubmit={submitReopen} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-ink-2">
            It goes back to the same staff member, and the coordinator gets 48 hours to have it done
            properly.
          </p>
          <FormField
            label="What is still wrong?"
            hint={`At least ${TEXT_LIMITS.REOPEN_REASON_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe what remains unfixed or came back..."
              />
            )}
          </FormField>
          <FileDrop
            label="Optional photo"
            hint="JPG, PNG or WebP, up to 5 MB."
            accept={PHOTO_LIMITS.TYPES}
            maxFiles={1}
            files={photos}
            onAdd={handleReopenAddPhotos}
            onRemove={() => {
              setPhotos([])
              setPhotoError(null)
            }}
            error={photoError}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Send it back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
