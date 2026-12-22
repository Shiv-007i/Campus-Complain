import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Select from '@/components/ui/Select.jsx'
import { ACTION, ISSUE_STATUS as S } from '@/domain/constants.js'
import { TRANSITION_SCHEMAS } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

function AssignForm({ issue, reassign, staffList, onClose, onTransition, pending }) {
  const [assigneeId, setAssigneeId] = useState('')
  // Each option shows the person's open load so the coordinator can balance work (§13.1).
  // People who work on this category come first, the least busy at the top; others stay
  // available, because a coordinator may have a good reason.
  const toOptions = (members) =>
    members
      .sort((a, b) => a.openAssignments - b.openAssignments)
      .map((member) => ({
        value: member.id,
        label: `${member.name} · ${member.trade} (${member.openAssignments} open)`,
      }))
  const available = staffList.filter((member) => !reassign || member.id !== issue.assigneeId)
  const handles = (member) => member.categoryIds?.includes(issue.categoryId)
  const staffOptions = [
    { group: `Works on ${issue.categoryName}`, options: toOptions(available.filter(handles)) },
    { group: 'Other staff', options: toOptions(available.filter((m) => !handles(m))) },
  ].filter((group) => group.options.length > 0)

  return (
    <ActionForm
      noteLabel={reassign ? 'Reason for reassigning' : 'Assignment note (optional)'}
      submitLabel={reassign ? 'Reassign' : 'Assign'}
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        // Reassigning needs a note; first assignment does not (§4.2).
        const data = throwFirstError(
          TRANSITION_SCHEMAS[reassign ? ACTION.REASSIGN : ACTION.ASSIGN].safeParse({
            assigneeId,
            note: note.trim() || undefined,
          }),
        )
        await onTransition({ to: S.ASSIGNED, assigneeId: data.assigneeId, note: data.note })
        onClose()
      }}
    >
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
    </ActionForm>
  )
}

/** Assign (VERIFIED) or reassign (ASSIGNED) a maintenance staff member. */
export default function AssignDialog({ open, reassign, onClose, ...props }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={reassign ? 'Reassign maintenance staff' : 'Assign maintenance staff'}
    >
      {open && <AssignForm reassign={reassign} onClose={onClose} {...props} />}
    </Dialog>
  )
}
