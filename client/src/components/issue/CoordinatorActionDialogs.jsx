import { useState } from 'react'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Select from '@/components/ui/Select.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import {
  ACTION,
  ISSUE_STATUS as S,
  PHOTO_LIMITS,
  PRIORITIES,
  PRIORITY,
  PRIORITY_LABEL,
  REJECT_REASON,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { formatDateTime } from '@/domain/format.js'
import { TRANSITION_SCHEMAS, ackSchema, toFieldErrors } from '@/domain/schemas.js'
import { getResolutionDeadline } from '@/domain/sla.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))
const REJECT_OPTIONS = [
  { value: REJECT_REASON.DUPLICATE, label: 'Duplicate of an existing issue' },
  { value: REJECT_REASON.INVALID, label: 'Invalid report' },
  { value: REJECT_REASON.OUT_OF_SCOPE, label: 'Out of campus scope' },
]

export default function CoordinatorActionDialogs({
  issue,
  activeDialog,
  onClose,
  staffList = [],
  duplicateCandidates = [],
  onTransition,
  onAckEscalation,
  pending,
}) {
  const [priority, setPriority] = useState(issue.urgency ?? PRIORITY.MEDIUM)
  const [rejectReason, setRejectReason] = useState(REJECT_REASON.INVALID)
  const [duplicateOfId, setDuplicateOfId] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [note, setNote] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState(null)

  const resetAndClose = () => {
    setNote('')
    setPhotos([])
    setDuplicateOfId('')
    setAssigneeId('')
    setError(null)
    onClose()
  }

  const handleSubmitError = (err, fallback) => {
    const firstField = err?.fields ? Object.values(err.fields)[0] : null
    setError(firstField ?? err?.message ?? fallback)
  }

  const submitVerify = async (event) => {
    event.preventDefault()
    const parsed = TRANSITION_SCHEMAS[ACTION.VERIFY].safeParse({
      priority,
      note: note.trim() || undefined,
    })
    if (!parsed.success) {
      setError(Object.values(toFieldErrors(parsed.error))[0])
      return
    }
    try {
      await onTransition({ to: S.VERIFIED, priority: parsed.data.priority, note: parsed.data.note })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not verify issue.')
    }
  }

  const submitReject = async (event) => {
    event.preventDefault()
    const parsed = TRANSITION_SCHEMAS[ACTION.REJECT].safeParse({
      rejectReason,
      note,
      duplicateOfId:
        rejectReason === REJECT_REASON.DUPLICATE ? duplicateOfId || undefined : undefined,
    })
    if (!parsed.success) {
      setError(Object.values(toFieldErrors(parsed.error))[0])
      return
    }
    try {
      await onTransition({
        to: S.REJECTED,
        rejectReason: parsed.data.rejectReason,
        note: parsed.data.note,
        duplicateOfId: parsed.data.duplicateOfId,
      })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not reject issue.')
    }
  }

  const submitAssign = async (event) => {
    event.preventDefault()
    const actionKey = activeDialog === ACTION.REASSIGN ? ACTION.REASSIGN : ACTION.ASSIGN
    const parsed = TRANSITION_SCHEMAS[actionKey].safeParse({
      assigneeId,
      note: note.trim() || undefined,
    })
    if (!parsed.success) {
      setError(Object.values(toFieldErrors(parsed.error))[0])
      return
    }
    try {
      await onTransition({
        to: S.ASSIGNED,
        assigneeId: parsed.data.assigneeId,
        note: parsed.data.note,
      })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not assign staff member.')
    }
  }

  const submitStart = async (event) => {
    event.preventDefault()
    try {
      await onTransition({ to: S.IN_PROGRESS, note: note.trim() || undefined })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not start work.')
    }
  }

  const submitResolve = async (event) => {
    event.preventDefault()
    const parsed = TRANSITION_SCHEMAS[ACTION.RESOLVE].safeParse({
      note,
      photo: photos[0],
    })
    if (!parsed.success) {
      setError(Object.values(toFieldErrors(parsed.error))[0])
      return
    }
    try {
      await onTransition({ to: S.RESOLVED, note: parsed.data.note, photo: parsed.data.photo })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not mark issue resolved.')
    }
  }

  const submitAck = async (event) => {
    event.preventDefault()
    const parsed = ackSchema.safeParse({ note })
    if (!parsed.success) {
      setError(toFieldErrors(parsed.error).note)
      return
    }
    const pendingEsc = [...(issue.escalations ?? [])]
      .filter((e) => !e.ackAt)
      .sort((a, b) => b.level - a.level)[0]
    if (!pendingEsc) {
      setError('No unacknowledged escalation found.')
      return
    }
    try {
      await onAckEscalation({ escId: pendingEsc.id, note: parsed.data.note })
      resetAndClose()
    } catch (err) {
      handleSubmitError(err, 'Could not acknowledge escalation.')
    }
  }

  const handlePhotoAdd = async (added) => {
    const file = added[0]
    if (!file) return
    const processed =
      PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
        ? await downscaleImage(file)
        : file
    setPhotos([processed])
  }

  const computedDeadline = getResolutionDeadline(new Date().toISOString(), priority)
  const staffOptions = staffList
    .filter((s) => (activeDialog === ACTION.REASSIGN ? s.id !== issue.assigneeId : true))
    .map((member) => ({
      value: member.id,
      label: `${member.name} · ${member.trade} (${member.openAssignments} open)`,
    }))
  const duplicateOptions = duplicateCandidates
    .filter((item) => item.id !== issue.id)
    .map((item) => ({
      value: item.id,
      label: `${item.code} · ${item.title}`,
    }))

  return (
    <>
      <Dialog
        open={activeDialog === ACTION.VERIFY}
        onClose={resetAndClose}
        title="Verify issue & set priority"
      >
        <form onSubmit={submitVerify} className="flex flex-col gap-4" noValidate>
          <SegmentedControl
            legend="Final priority"
            name="verify-priority"
            options={PRIORITY_OPTIONS}
            value={priority}
            onChange={setPriority}
            hint={`Computed deadline: ${formatDateTime(computedDeadline.toISOString())} (IST)`}
          />
          <FormField label="Verification note (optional)" error={error}>
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Verify issue
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={activeDialog === ACTION.REJECT} onClose={resetAndClose} title="Reject issue">
        <form onSubmit={submitReject} className="flex flex-col gap-4" noValidate>
          <FormField label="Reason">
            {(field) => (
              <Select
                {...field}
                value={rejectReason}
                options={REJECT_OPTIONS}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            )}
          </FormField>
          {rejectReason === REJECT_REASON.DUPLICATE && (
            <FormField label="Original issue">
              {(field) => (
                <Select
                  {...field}
                  value={duplicateOfId}
                  placeholder="Select original issue"
                  options={duplicateOptions}
                  onChange={(e) => setDuplicateOfId(e.target.value)}
                />
              )}
            </FormField>
          )}
          <FormField
            label="Explanation note"
            hint={`At least ${TEXT_LIMITS.REJECT_NOTE_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={pending}>
              Reject issue
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.ASSIGN || activeDialog === ACTION.REASSIGN}
        onClose={resetAndClose}
        title={
          activeDialog === ACTION.REASSIGN
            ? 'Reassign maintenance staff'
            : 'Assign maintenance staff'
        }
      >
        <form onSubmit={submitAssign} className="flex flex-col gap-4" noValidate>
          <FormField label="Staff member">
            {(field) => (
              <Select
                {...field}
                value={assigneeId}
                placeholder="Select staff member"
                options={staffOptions}
                onChange={(e) => setAssigneeId(e.target.value)}
              />
            )}
          </FormField>
          <FormField
            label={
              activeDialog === ACTION.REASSIGN
                ? 'Reason for reassigning'
                : 'Assignment note (optional)'
            }
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              {activeDialog === ACTION.REASSIGN ? 'Reassign' : 'Assign'}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={activeDialog === ACTION.START} onClose={resetAndClose} title="Start work">
        <form onSubmit={submitStart} className="flex flex-col gap-4" noValidate>
          <FormField label="Progress note (optional)" error={error}>
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Mark in progress
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.RESOLVE}
        onClose={resetAndClose}
        title="Mark issue resolved"
      >
        <form onSubmit={submitResolve} className="flex flex-col gap-4" noValidate>
          <FormField
            label="Resolution note"
            hint={`At least ${TEXT_LIMITS.RESOLUTION_NOTE_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <FileDrop
            label="Optional resolution photo"
            hint="JPG, PNG or WebP, up to 5 MB."
            accept={PHOTO_LIMITS.TYPES}
            maxFiles={1}
            files={photos}
            onAdd={handlePhotoAdd}
            onRemove={() => setPhotos([])}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Mark resolved
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.ACKNOWLEDGE_ESCALATION}
        onClose={resetAndClose}
        title="Acknowledge escalation"
      >
        <form onSubmit={submitAck} className="flex flex-col gap-4" noValidate>
          <FormField
            label="Response note"
            hint={`At least ${TEXT_LIMITS.ACK_NOTE_MIN} characters.`}
            error={error}
          >
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Acknowledge
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
