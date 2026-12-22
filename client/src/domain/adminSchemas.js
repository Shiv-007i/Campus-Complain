/**
 * Validation for accounts and campus data (README §3.1 "Manage users / categories /
 * locations"). Kept apart from schemas.js so students do not download it.
 */
import { z } from 'zod'
import { IDENTIFIER_PATTERN, ROLE } from '@/domain/constants.js'
import { choice, text } from '@/domain/schemas.js'

export const PASSWORD_MIN = 8

// bcrypt ignores everything after 72 bytes, so longer passwords would be misleading.
const newPassword = z
  .string({ error: 'Enter a password' })
  .min(PASSWORD_MIN, `At least ${PASSWORD_MIN} characters`)
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password is too long')

export const changePasswordSchema = z.object({
  currentPassword: z.string({ error: 'Enter your current password' }).min(1).max(200),
  newPassword,
})

export const resetPasswordSchema = z.object({ password: newPassword })

/** What a login ID looks like for each role (§3). */
const ID_RULE = {
  [ROLE.STUDENT]: [IDENTIFIER_PATTERN.ROLL_NUMBER, 'Use a 13-digit roll number'],
  [ROLE.COORDINATOR]: [/^CRD-\d{3}$/, 'Use an ID such as CRD-006'],
  [ROLE.STAFF]: [/^STF-\d{3}$/, 'Use an ID such as STF-011'],
  [ROLE.ADMIN]: [/^ADM-\d{3}$/, 'Use an ID such as ADM-002'],
}

/** Fields an admin may change later. The role and login ID are fixed once created. */
const profileFields = {
  name: text(2, 60),
  email: z.email({ error: 'Enter a valid email address' }).trim().toLowerCase(),
  section: text(0, 40).optional(),
  hostelRoom: text(0, 20).optional(),
  trade: text(0, 40).optional(),
  // Which categories a staff member works on. Coordinators get theirs on the Campus page.
  categoryIds: z.array(z.string()).optional(),
}

export const createUserSchema = z
  .object({
    role: z.enum(Object.values(ROLE), { error: 'Choose a role' }),
    identifier: z.string({ error: 'Required' }).trim().toUpperCase(),
    password: newPassword,
    ...profileFields,
  })
  .superRefine((user, ctx) => {
    const [pattern, message] = ID_RULE[user.role]
    if (!pattern.test(user.identifier)) {
      ctx.addIssue({ code: 'custom', path: ['identifier'], message })
    }
    if (user.role === ROLE.STAFF && !user.trade) {
      ctx.addIssue({ code: 'custom', path: ['trade'], message: 'Enter a trade' })
    }
  })

export const updateUserSchema = z.object({ ...profileFields, active: z.boolean() }).partial()

const placeCode = z
  .string({ error: 'Required' })
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{1,16}$/, 'Letters, numbers and hyphens, up to 16')

export const createCategorySchema = z.object({
  id: z
    .string({ error: 'Required' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3,6}$/, 'Use 3 to 6 letters, such as LIFT'),
  name: text(3, 40),
  coordinatorId: choice('Choose a coordinator'),
})
export const updateCategorySchema = createCategorySchema.omit({ id: true }).partial()

/** One schema per level of the location tree: Block → Floor → Room (§7.3). */
export const PLACE_SCHEMAS = {
  blocks: z.object({ code: placeCode, name: text(2, 60) }),
  floors: z.object({ label: text(1, 12), blockId: choice('Choose a block') }),
  rooms: z.object({ code: placeCode, name: text(2, 60), floorId: choice('Choose a floor') }),
}
