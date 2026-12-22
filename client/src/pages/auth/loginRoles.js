import { ClipboardCheck, GraduationCap, ShieldCheck, Wrench } from 'lucide-react'
import { z } from 'zod'
import { IDENTIFIER_PATTERN, ROLE } from '@/domain/constants.js'
import { loginSchema } from '@/domain/schemas.js'

/** What differs between the four login pages; everything else is shared (LoginPage.jsx). */
export const LOGIN_ROLES = Object.freeze({
  [ROLE.STUDENT]: {
    name: 'Student',
    heading: 'Student login',
    Icon: GraduationCap,
    accent: 'var(--color-role-student)',
    summary: 'Report a problem on campus and follow it until it is fixed.',
    idLabel: 'Roll number',
    example: '2599900000001',
    formatError: 'This page is for students. A roll number has 13 digits, like 2599900000001.',
    notYou: 'Not a student?',
    points: [
      ['Report', 'Pick the exact room, add a photo, and say what is wrong.'],
      ['Follow', 'See every step on a timeline, with a deadline.'],
      ['Confirm', 'Say whether it is really fixed, or escalate if it is late.'],
    ],
    password: 'Student@123',
    demo: [['Main demo student', '2599900000001']],
  },
  [ROLE.COORDINATOR]: {
    name: 'Coordinator',
    heading: 'Coordinator login',
    Icon: ClipboardCheck,
    accent: 'var(--color-role-coordinator)',
    summary: 'Check new reports, set deadlines and send the right person.',
    idLabel: 'Coordinator ID',
    example: 'CRD-001',
    formatError: 'This page is for coordinators. A coordinator ID looks like CRD-001.',
    notYou: 'Not a coordinator?',
    points: [
      ['Verify', 'Check new reports within 24 h and set the priority.'],
      ['Assign', 'Give each job to someone with the right trade.'],
      ['Answer', 'See overdue and escalated issues first.'],
    ],
    password: 'Coord@123',
    demo: [
      ['Electrical', 'CRD-001'],
      ['Plumbing', 'CRD-002'],
      ['IT and classrooms', 'CRD-005'],
    ],
  },
  [ROLE.STAFF]: {
    name: 'Maintenance staff',
    heading: 'Staff login',
    Icon: Wrench,
    accent: 'var(--color-role-staff)',
    summary: 'See the jobs in your trade and mark them fixed.',
    idLabel: 'Staff ID',
    example: 'STF-001',
    formatError: 'This page is for staff. A staff ID looks like STF-001.',
    notYou: 'Not on the maintenance staff?',
    points: [
      ['See', 'Your jobs, with the closest deadline first.'],
      ['Start', 'Tell the student that work has begun.'],
      ['Finish', 'Mark it fixed with a short note.'],
    ],
    password: 'Staff@123',
    demo: [
      ['Electrician', 'STF-001'],
      ['Plumber', 'STF-003'],
      ['Carpenter', 'STF-005'],
      ['Housekeeping supervisor', 'STF-007'],
      ['IT technician', 'STF-009'],
    ],
  },
  [ROLE.ADMIN]: {
    name: 'Admin',
    heading: 'Admin login',
    Icon: ShieldCheck,
    accent: 'var(--color-role-admin)',
    summary: 'Manage people and places, and see how the campus is doing.',
    idLabel: 'Admin ID',
    example: 'ADM-001',
    formatError: 'This page is for admins. An admin ID looks like ADM-001.',
    notYou: 'Not an admin?',
    points: [
      ['Manage', 'People, categories and campus locations.'],
      ['Step in', 'Answer issues escalated to the highest level.'],
      ['Measure', 'Resolution times, trends and deadlines met.'],
    ],
    password: 'Admin@123',
    demo: [['Campus admin', 'ADM-001']],
  },
})

const ROLE_BY_PREFIX = { CRD: ROLE.COORDINATOR, STF: ROLE.STAFF, ADM: ROLE.ADMIN }

/** The role an ID belongs to, or undefined when it is not a valid ID. */
export function roleOfIdentifier(identifier) {
  const id = identifier.trim().toUpperCase()
  if (IDENTIFIER_PATTERN.ROLL_NUMBER.test(id)) return ROLE.STUDENT
  return ROLE_BY_PREFIX[IDENTIFIER_PATTERN.STAFF_ID.exec(id)?.[1]]
}

/** loginSchema, narrowed to one role's own kind of ID. */
export function loginSchemaFor(role) {
  const { idLabel, formatError } = LOGIN_ROLES[role]
  return loginSchema.extend({
    identifier: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, `Enter your ${idLabel[0].toLowerCase()}${idLabel.slice(1)}`)
      .refine((id) => roleOfIdentifier(id) === role, formatError),
  })
}
