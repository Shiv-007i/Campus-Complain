/**
 * Validation schemas for every form and API input (README §4.2, §6.3, §7.1, §12.1, §13.1).
 * The forms use them through react-hook-form, the mock API returns 422 with
 * them, and Phase 2 reuses them on the server, so the limits live in one place.
 */
import { z } from 'zod'
import {
  ACTION,
  ADMIN_DECISION_LABEL,
  ADMIN_NEED_LABEL,
  ESCALATION_KIND,
  IDENTIFIER_PATTERN,
  PHOTO_LIMITS,
  PRIORITIES,
  PRIORITY,
  RATING_MAX,
  REJECT_REASON,
  TEXT_LIMITS as T,
} from '@/domain/constants.js'

// ── Reusable field builders ─────────────────────────────────────────────────
/** A trimmed string with README length limits and plain error messages (§14.9). */
export const text = (min, max) => {
  let schema = z.string({ error: 'Required' }).trim()
  // A one-character minimum just means "not empty", so say that plainly.
  if (min) schema = schema.min(min, min === 1 ? 'Required' : `At least ${min} characters`)
  if (max) schema = schema.max(max, `At most ${max} characters`)
  return schema
}

/** A required choice from a select list. */
export const choice = (message) => z.string({ error: message }).trim().min(1, message)

const priorityField = z.enum(PRIORITIES, { error: 'Choose a priority' })

/**
 * A photo: a browser File, or anything with the same `type` and `size`
 * (so the server can check Multer files the same way in Phase 2).
 */
const isFileLike = (value) =>
  value != null && typeof value.type === 'string' && typeof value.size === 'number'

const photoSchema = z
  .custom(isFileLike, 'Choose an image file')
  .refine((file) => PHOTO_LIMITS.TYPES.includes(file?.type), 'Use a JPG, PNG or WebP image')
  .refine(
    (file) => file?.size <= PHOTO_LIMITS.MAX_BYTES,
    `Each photo must be ${PHOTO_LIMITS.MAX_BYTES / (1024 * 1024)} MB or smaller`,
  )

const photosField = z
  .array(photoSchema, { error: 'Add at least 1 photo' })
  .min(PHOTO_LIMITS.MIN, `Add at least ${PHOTO_LIMITS.MIN} photo`)
  .max(PHOTO_LIMITS.MAX, `Add at most ${PHOTO_LIMITS.MAX} photos`)

// ── Login (§13.1) ───────────────────────────────────────────────────────────
const isLoginIdentifier = (value) =>
  IDENTIFIER_PATTERN.ROLL_NUMBER.test(value) || IDENTIFIER_PATTERN.STAFF_ID.test(value)

export const loginSchema = z.object({
  identifier: z
    .string({ error: 'Enter your roll number or staff ID' })
    .trim()
    .toUpperCase()
    .refine(isLoginIdentifier, 'Enter a 13-digit roll number or a staff ID such as CRD-001'),
  // bcrypt reads only the first 72 bytes, so a cap keeps huge inputs from costing CPU.
  password: z
    .string({ error: 'Enter your password' })
    .min(1, 'Enter your password')
    .max(200, 'Password is too long'),
})

// ── Report an issue (§7.1) and edit it while REPORTED (§7.6) ─────────────────
/** Fields a reporter may change after submitting. */
const editableFields = {
  title: text(T.TITLE_MIN, T.TITLE_MAX),
  description: text(T.DESCRIPTION_MIN, T.DESCRIPTION_MAX),
  locationDetail: text(0, T.LOCATION_DETAIL_MAX).optional(),
  urgency: priorityField,
  photos: photosField,
}

export const reportIssueSchema = z.object({
  // The API also checks that it exists: an admin can add categories.
  categoryId: choice('Choose a category'),
  blockId: choice('Choose a block'),
  floorId: choice('Choose a floor'),
  roomId: choice('Choose a room or area'),
  ...editableFields,
  urgency: priorityField.default(PRIORITY.MEDIUM),
  consent: z
    .boolean({ error: 'Please confirm this report is accurate' })
    .refine((checked) => checked === true, 'Please confirm this report is accurate'),
})

/** Partial: only the fields sent are checked; others (such as roomId) are dropped. */
export const editIssueSchema = z.object(editableFields).partial()

// ── Transition inputs, one schema per action (§4.2) ─────────────────────────
// Keyed by the action that canTransition returns, because one target status
// can mean different things (ASSIGNED: assign, reassign or reopen).
const optionalNote = z.string().trim().optional()

const rejectSchema = z
  .object({
    rejectReason: z.enum(Object.values(REJECT_REASON), { error: 'Choose a reason' }),
    note: text(T.REJECT_NOTE_MIN),
    duplicateOfId: z.string().trim().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.rejectReason === REJECT_REASON.DUPLICATE && !value.duplicateOfId) {
      ctx.addIssue({
        code: 'custom',
        path: ['duplicateOfId'],
        message: 'Choose the original issue',
      })
    }
  })

export const TRANSITION_SCHEMAS = Object.freeze({
  [ACTION.VERIFY]: z.object({ priority: priorityField, note: optionalNote }),
  [ACTION.REJECT]: rejectSchema,
  [ACTION.WITHDRAW]: z.object({ note: optionalNote }),
  [ACTION.ASSIGN]: z.object({ assigneeId: choice('Choose a staff member'), note: optionalNote }),
  [ACTION.REASSIGN]: z.object({
    assigneeId: choice('Choose a staff member'),
    note: choice('Add a note explaining the change'),
  }),
  [ACTION.START]: z.object({ note: optionalNote }),
  [ACTION.RESOLVE]: z.object({
    note: text(T.RESOLUTION_NOTE_MIN),
    photo: photoSchema.optional(),
  }),
  // The student's review of the fix; they may close without one.
  [ACTION.CONFIRM_FIX]: z.object({
    rating: z.number().int().min(1).max(RATING_MAX).optional(),
    feedback: text(0, T.FEEDBACK_MAX).optional(),
  }),
  [ACTION.REOPEN]: z.object({
    note: text(T.REOPEN_REASON_MIN),
    photo: photoSchema.optional(),
  }),
})

// ── Escalation, acknowledgement and comments (§6.3, §12.1) ──────────────────
const longText = text(T.ESCALATION_REASON_MIN, T.APPLICATION_MAX)

/** What each kind of escalation must contain (D-028). */
export const ESCALATION_SCHEMAS = Object.freeze({
  [ESCALATION_KIND.REMINDER]: z.object({ reason: longText }),
  [ESCALATION_KIND.STUDENT_APPLICATION]: z.object({
    reason: longText, // what happened
    tried: longText,
    wanted: longText,
    photo: photoSchema.optional(),
  }),
  [ESCALATION_KIND.COORDINATOR_REQUEST]: z.object({
    need: z.enum(Object.keys(ADMIN_NEED_LABEL), { error: 'Choose what you need' }),
    reason: longText,
  }),
})

export const ackSchema = z.object({ note: text(T.ACK_NOTE_MIN, T.APPLICATION_MAX) })

/** The admin's answer to a coordinator also needs a decision. */
export const adminDecisionSchema = ackSchema.extend({
  decision: z.enum(Object.keys(ADMIN_DECISION_LABEL), { error: 'Approve or decline' }),
})

/** Changing the final priority after verification (§5.1). */
export const changePrioritySchema = z.object({
  priority: priorityField,
  note: text(T.PRIORITY_NOTE_MIN),
})

export const commentSchema = z.object({ body: text(T.COMMENT_MIN, T.COMMENT_MAX) })

// ── Errors in the API's shape (§12) ─────────────────────────────────────────
/**
 * Turn a ZodError into `{ field: message }`, first message per field.
 * Nested paths use their top field, so a bad second photo shows under "photos".
 */
export function toFieldErrors(error) {
  const fields = {}
  for (const issue of error?.issues ?? []) {
    const field = String(issue.path[0] ?? '')
    if (!(field in fields)) fields[field] = issue.message
  }
  return fields
}
