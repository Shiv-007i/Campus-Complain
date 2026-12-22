import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import SearchField from '@/components/ui/SearchField.jsx'
import Select from '@/components/ui/Select.jsx'
import { ACTION, ISSUE_STATUS as S, REJECT_REASON, TEXT_LIMITS } from '@/domain/constants.js'
import { TRANSITION_SCHEMAS } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

const REJECT_OPTIONS = [
  { value: REJECT_REASON.DUPLICATE, label: 'Duplicate of an existing issue' },
  { value: REJECT_REASON.INVALID, label: 'Invalid report' },
  { value: REJECT_REASON.OUT_OF_SCOPE, label: 'Out of campus scope' },
]

function RejectForm({ issue, candidates, onClose, onTransition, pending }) {
  const [reason, setReason] = useState(REJECT_REASON.INVALID)
  const [duplicateOfId, setDuplicateOfId] = useState('')
  const isDuplicate = reason === REJECT_REASON.DUPLICATE
  const [search, setSearch] = useState('')
  const words = search.trim().toLowerCase()
  const matches = (item) =>
    words
      ? `${item.code} ${item.title} ${item.location.label}`.toLowerCase().includes(words)
      : item.categoryId === issue.categoryId
  const duplicateOptions = candidates
    .filter((item) => item.id !== issue.id && (matches(item) || item.id === duplicateOfId))
    .map((item) => ({ value: item.id, label: `${item.code} · ${item.title}` }))

  return (
    <ActionForm
      noteLabel="Explanation note"
      noteHint={`At least ${TEXT_LIMITS.REJECT_NOTE_MIN} characters.`}
      submitLabel="Reject issue"
      variant="danger"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        // A duplicate must name the original issue (§4.2).
        const data = throwFirstError(
          TRANSITION_SCHEMAS[ACTION.REJECT].safeParse({
            rejectReason: reason,
            note,
            duplicateOfId: isDuplicate ? duplicateOfId || undefined : undefined,
          }),
        )
        await onTransition({ to: S.REJECTED, ...data })
        onClose()
      }}
    >
      <FormField label="Reason">
        {(field) => (
          <Select
            {...field}
            value={reason}
            options={REJECT_OPTIONS}
            onChange={(e) => setReason(e.target.value)}
          />
        )}
      </FormField>
      {isDuplicate && (
        <SearchField
          id="duplicate-search"
          label="Search all open issues"
          placeholder="Search all open issues by title, room or code"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          // Enter here means "search", not "reject the issue".
          onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
        />
      )}
      {isDuplicate && (
        <FormField
          label="Original issue"
          hint={words ? `${duplicateOptions.length} found` : 'Open issues in the same category.'}
        >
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
    </ActionForm>
  )
}

/** Reject a REPORTED issue as duplicate, invalid or out of scope (§4.2). */
export default function RejectDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Reject issue">
      {open && <RejectForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
