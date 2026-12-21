import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import {
  ACTION,
  ESCALATION,
  PHOTO_LIMITS,
  REOPEN,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { TRANSITION_SCHEMAS, escalationSchema, toFieldErrors } from '@/domain/schemas.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

const LEVEL_TARGET = { 1: 'the category coordinator', 2: 'Admin' }

export default function StudentResolutionDialogs({
  issue,
  activeDialog,
  onClose,
  onEscalate,
  onConfirmFix,
  onReopen,
  pending,
}) {
  const [reason, setReason] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState(null)

  const resetAndClose = () => {
    setReason('')
    setPhotos([])
    setError(null)
    onClose()
  }

  const nextLevel = (issue.escalationLevel ?? 0) + 1

  const submitEscalate = async (event) => {
    event.preventDefault()
    const parsed = escalationSchema.safeParse({ reason })
    if (!parsed.success) {
      setError(toFieldErrors(parsed.error).reason)
      return
    }
    setError(null)
    try {
      await onEscalate(parsed.data.reason)
      resetAndClose()
    } catch (err) {
      setError(err?.fields?.reason ?? err?.message ?? 'Could not escalate issue.')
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
      setError(fields.note ?? fields.photo ?? 'Please fix the form.')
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
  }

  return (
    <>
      <Dialog
        open={activeDialog === ACTION.ESCALATE}
        onClose={resetAndClose}
        title={`Escalate to ${LEVEL_TARGET[nextLevel] ?? 'Admin'}`}
      >
        <form onSubmit={submitEscalate} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-ink-2">
            This will notify <span className="font-medium text-ink">{LEVEL_TARGET[nextLevel]}</span>{' '}
            and add an escalation event to the timeline. An issue can be escalated at most{' '}
            {ESCALATION.MAX_LEVEL} times.
          </p>
          <FormField
            label="Reason for escalating"
            hint={`At least ${TEXT_LIMITS.ESCALATION_REASON_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why this needs urgent attention..."
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={pending}>
              Confirm escalation
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.CONFIRM_FIX}
        onClose={resetAndClose}
        title="Confirm the issue is fixed?"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-2">
            Closing <span className="font-mono">{issue.code}</span> records that the maintenance
            work resolved your complaint.
          </p>
          {error && (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button
              type="button"
              loading={pending}
              onClick={async () => {
                setError(null)
                try {
                  await onConfirmFix()
                  resetAndClose()
                } catch (err) {
                  setError(err?.message ?? 'Could not close complaint.')
                }
              }}
            >
              Yes, it&apos;s fixed
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.REOPEN}
        onClose={resetAndClose}
        title="Reopen complaint (not fixed)"
      >
        <form onSubmit={submitReopen} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-ink-2">
            This returns the issue to the same assignee. You have reopened it{' '}
            {issue.reopenCount} of {REOPEN.MAX_COUNT} allowed times.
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
            onRemove={() => setPhotos([])}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Reopen complaint
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
