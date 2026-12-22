import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import { ACTION, RATING_MAX } from '@/domain/constants.js'
import { TRANSITION_SCHEMAS } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'

const RATINGS = Array.from({ length: RATING_MAX }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}))
const RATING_WORD = { 1: 'Poor', 2: 'Not great', 3: 'Okay', 4: 'Good', 5: 'Very good' }

function ConfirmFixForm({ onClose, onConfirmFix, pending }) {
  const [rating, setRating] = useState('')
  return (
    <ActionForm
      noteLabel="Feedback (optional)"
      noteHint="The coordinator and the staff member see your review."
      submitLabel="Yes, it's fixed"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (feedback) => {
        const review = throwFirstError(
          TRANSITION_SCHEMAS[ACTION.CONFIRM_FIX].safeParse({
            rating: rating ? Number(rating) : undefined,
            feedback: feedback.trim() || undefined,
          }),
        )
        await onConfirmFix(review)
        onClose()
      }}
    >
      <p className="text-sm text-ink-2">
        Please check it first. If it is not good enough, press Cancel and choose “Not fixed”.
      </p>
      <SegmentedControl
        legend="How good is the fix? (optional)"
        name="rating"
        options={RATINGS}
        value={rating}
        onChange={setRating}
        hint={rating ? RATING_WORD[rating] : '1 is poor, 5 is very good.'}
      />
    </ActionForm>
  )
}

/** Closes the complaint with the student's review of the work (D-028). */
export default function ConfirmFixDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Is it really fixed?">
      {open && <ConfirmFixForm onClose={onClose} {...props} />}
    </Dialog>
  )
}
