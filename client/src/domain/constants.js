/**
 * Domain constants: the single home for every status, role, limit and window
 * in the business rules (README §3–§8, §12). Pure data, no React.
 * Other files import from here instead of repeating strings or numbers (§15).
 */

// Object.freeze on lists and lookup maps so no code can change a rule at runtime.
const freezeList = (items) => Object.freeze(items.map((item) => Object.freeze(item)))

// ── Time ────────────────────────────────────────────────────────────────────
export const MINUTE_MS = 60 * 1000
export const HOUR_MS = 60 * MINUTE_MS
export const DAY_MS = 24 * HOUR_MS

/** All dates are shown in Indian Standard Time (§5.3). */
export const TIMEZONE = 'Asia/Kolkata'

/** date-fns patterns: "21 Dec 2026, 9:40 pm" and, inside deadline labels, "23 Dec, 6:00 pm" (§5.2, §5.3). */
export const DATE_FORMAT = Object.freeze({
  ABSOLUTE: 'd MMM yyyy, h:mm aaa',
  SHORT: 'd MMM, h:mm aaa',
})

// ── Identifiers (§3, §7.7, §13.1) ───────────────────────────────────────────
/** Login identifiers: a 13-digit roll number, or a staff ID such as CRD-001. */
export const IDENTIFIER_PATTERN = Object.freeze({
  ROLL_NUMBER: /^\d{13}$/,
  STAFF_ID: /^(CRD|STF|ADM)-\d{3}$/,
})

/** Human issue code CF-YYYY-NNNN, e.g. CF-2026-0142 (§7.7). */
export const ISSUE_CODE = Object.freeze({
  PREFIX: 'CF',
  SEQUENCE_DIGITS: 4,
  PATTERN: /^CF-\d{4}-\d{4,}$/,
})

// ── Roles (§3) ──────────────────────────────────────────────────────────────
export const ROLE = Object.freeze({
  STUDENT: 'STUDENT',
  COORDINATOR: 'COORDINATOR',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN',
})

/** How each role is named on the timeline (§13.1). */
export const ROLE_LABEL = Object.freeze({
  STUDENT: 'Student',
  COORDINATOR: 'Coordinator',
  STAFF: 'Maintenance staff',
  ADMIN: 'Admin',
  SYSTEM: 'System',
})

/** Actor role for changes the system makes itself, such as auto-close (§4.2, §12.2). */
export const SYSTEM_ROLE = 'SYSTEM'

// ── Issue statuses (§4.1) ───────────────────────────────────────────────────
export const ISSUE_STATUS = Object.freeze({
  REPORTED: 'REPORTED',
  VERIFIED: 'VERIFIED',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
})

export const STATUSES = Object.freeze(Object.values(ISSUE_STATUS))

/** Statuses an issue can never leave. */
export const TERMINAL_STATUSES = Object.freeze([
  ISSUE_STATUS.CLOSED,
  ISSUE_STATUS.REJECTED,
  ISSUE_STATUS.WITHDRAWN,
])

/** Work that is still in a staff member's hands; a resolved job waits for the student. */
export const WORK_STATUSES = Object.freeze([ISSUE_STATUS.ASSIGNED, ISSUE_STATUS.IN_PROGRESS])

/** The path shown to users on the timeline, including future steps (§4.1, §13.1). */
export const HAPPY_PATH = Object.freeze([
  ISSUE_STATUS.REPORTED,
  ISSUE_STATUS.VERIFIED,
  ISSUE_STATUS.ASSIGNED,
  ISSUE_STATUS.IN_PROGRESS,
  ISSUE_STATUS.RESOLVED,
  ISSUE_STATUS.CLOSED,
])

export const isTerminal = (status) => TERMINAL_STATUSES.includes(status)

/** Display names for statuses (§4.1, §14.2). */
export const STATUS_LABEL = Object.freeze({
  REPORTED: 'Reported',
  VERIFIED: 'Verified',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
})

// ── Priorities and deadlines (§5) ───────────────────────────────────────────
export const PRIORITY = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
})

/** Lowest to highest; the index + 1 is the number of filled ticks in PriorityMark (§14.2). */
export const PRIORITIES = Object.freeze(Object.values(PRIORITY))

export const PRIORITY_LABEL = Object.freeze({
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
})

/** Resolution window counted from `verifiedAt`, by final priority (§5.1). */
export const RESOLUTION_WINDOW_MS = Object.freeze({
  [PRIORITY.CRITICAL]: 8 * HOUR_MS,
  [PRIORITY.HIGH]: 24 * HOUR_MS,
  [PRIORITY.MEDIUM]: 3 * DAY_MS,
  [PRIORITY.LOW]: 7 * DAY_MS,
})

/** A REPORTED issue must be verified or rejected within this time (§5.1). */
export const VERIFICATION_WINDOW_MS = 24 * HOUR_MS

/** "Due soon" once 25 % or less of the window remains (§5.2). */
export const DUE_SOON_FRACTION = 0.25

/** The two clocks (§5.1): verifying a REPORTED issue, then resolving a verified one. */
export const DEADLINE_CLOCK = Object.freeze({
  VERIFICATION: 'VERIFICATION',
  RESOLUTION: 'RESOLUTION',
})

/** Derived deadline states, computed in sla.js and never stored (§5.2). */
export const DEADLINE_STATE = Object.freeze({
  ON_TRACK: 'ON_TRACK',
  DUE_SOON: 'DUE_SOON',
  OVERDUE: 'OVERDUE',
  MET: 'MET',
  MISSED: 'MISSED',
})

// ── Confirm, reopen and auto-close (§4.2, §4.3) ─────────────────────────────
/** After RESOLVED, the reporter has 72 h to confirm or say "not fixed"; then it auto-closes. */
export const CONFIRM_WINDOW_MS = 72 * HOUR_MS

// ── Actions an actor can take on an issue (§3.1, §4.2, §13.1) ───────────────
/** Returned by getAvailableActions(); the Actions panel shows only these. */
export const ACTION = Object.freeze({
  VERIFY: 'VERIFY',
  REJECT: 'REJECT',
  WITHDRAW: 'WITHDRAW',
  ASSIGN: 'ASSIGN',
  REASSIGN: 'REASSIGN',
  START: 'START',
  RESOLVE: 'RESOLVE',
  CONFIRM_FIX: 'CONFIRM_FIX',
  REOPEN: 'REOPEN',
  AUTO_CLOSE: 'AUTO_CLOSE',
  EDIT: 'EDIT',
  COMMENT: 'COMMENT',
  ME_TOO: 'ME_TOO',
  ESCALATE: 'ESCALATE',
  APPLY_TO_ADMIN: 'APPLY_TO_ADMIN',
  ASK_ADMIN: 'ASK_ADMIN',
  ACKNOWLEDGE_ESCALATION: 'ACKNOWLEDGE_ESCALATION',
  CHANGE_PRIORITY: 'CHANGE_PRIORITY',
})

// ── Rejection (§4.2) ────────────────────────────────────────────────────────
export const REJECT_REASON = Object.freeze({
  DUPLICATE: 'DUPLICATE',
  INVALID: 'INVALID',
  OUT_OF_SCOPE: 'OUT_OF_SCOPE',
})

// ── Escalation (§6) ─────────────────────────────────────────────────────────
/** The coordinator's chances before the admin, and how long each one lasts (D-028). */
export const ESCALATION = Object.freeze({
  CHANCES: 2,
  CHANCE_MS: 48 * HOUR_MS,
})

export const ESCALATION_KIND = Object.freeze({
  REMINDER: 'REMINDER', // student to coordinator
  STUDENT_APPLICATION: 'STUDENT_APPLICATION', // student to admin, private
  COORDINATOR_REQUEST: 'COORDINATOR_REQUEST', // coordinator to admin
})

/** Why a coordinator needs the admin. */
export const ADMIN_NEED_LABEL = Object.freeze({
  MONEY: 'Money',
  PERMISSION: 'Permission',
  OTHER_DEPARTMENT: 'Another department',
  OTHER: 'Something else',
})

/** The admin's answer to a coordinator. */
export const ADMIN_DECISION_LABEL = Object.freeze({
  APPROVED: 'Approved',
  DECLINED: 'Declined',
})

/** The student's review of a fix, 1 (poor) to 5 (very good). */
export const RATING_MAX = 5

/** Why an issue cannot be escalated now; returned in `reasons[]` (§6.1, §6.4). */
export const ESCALATION_BLOCK = Object.freeze({
  NOT_REPORTER: 'NOT_REPORTER',
  STATUS_NOT_OPEN: 'STATUS_NOT_OPEN',
  NO_TRIGGER: 'NO_TRIGGER',
  CHANCE_RUNNING: 'CHANCE_RUNNING',
})

// ── Text, photo and report limits (§4.2, §6.3, §7, §12.1) ───────────────────
export const TEXT_LIMITS = Object.freeze({
  TITLE_MIN: 8,
  TITLE_MAX: 80,
  DESCRIPTION_MIN: 20,
  DESCRIPTION_MAX: 1000,
  LOCATION_DETAIL_MAX: 80,
  REJECT_NOTE_MIN: 10,
  RESOLUTION_NOTE_MIN: 10,
  REOPEN_REASON_MIN: 20,
  ESCALATION_REASON_MIN: 20,
  APPLICATION_MAX: 1000,
  FEEDBACK_MAX: 300,
  ACK_NOTE_MIN: 10,
  PRIORITY_NOTE_MIN: 10,
  COMMENT_MIN: 1,
  COMMENT_MAX: 500,
})

export const PHOTO_LIMITS = Object.freeze({
  MIN: 1,
  MAX: 3,
  MAX_BYTES: 5 * 1024 * 1024,
  TYPES: Object.freeze(['image/jpeg', 'image/png', 'image/webp']),
  // Downscale before "upload" so data URLs stay small in localStorage (§7.2).
  MAX_LONG_EDGE_PX: 1280,
  JPEG_QUALITY: 0.8,
})

/** A student may have at most this many issues in REPORTED at once (§7.6). */
export const MAX_OPEN_REPORTS = 5

/** The duplicate panel looks back this far for similar open issues (§7.5). */
export const DUPLICATE_LOOKBACK_MS = 14 * DAY_MS

// ── Categories (§3.2, §7.4) ─────────────────────────────────────────────────
/** `coordinatorId` is the coordinator's staff ID; `icon` is the lucide icon name. */
export const CATEGORIES = freezeList([
  { id: 'ELEC', name: 'Electrical', coordinatorId: 'CRD-001', icon: 'zap' },
  { id: 'PLMB', name: 'Plumbing and Water', coordinatorId: 'CRD-002', icon: 'droplet' },
  { id: 'FURN', name: 'Furniture and Civil', coordinatorId: 'CRD-003', icon: 'armchair' },
  {
    id: 'HKSP',
    name: 'Housekeeping and Sanitation',
    coordinatorId: 'CRD-004',
    icon: 'sparkles',
  },
  { id: 'ITNW', name: 'IT and Network', coordinatorId: 'CRD-005', icon: 'wifi' },
  { id: 'CLEQ', name: 'Classroom Equipment', coordinatorId: 'CRD-005', icon: 'projector' },
  { id: 'OTHR', name: 'Other', coordinatorId: 'CRD-005', icon: 'circle-help' },
])

// ── Timeline events and notifications (§12.2) ───────────────────────────────
export const EVENT_TYPE = Object.freeze({
  CREATED: 'CREATED',
  EDITED: 'EDITED',
  STATUS_CHANGED: 'STATUS_CHANGED',
  PRIORITY_CHANGED: 'PRIORITY_CHANGED',
  ASSIGNED: 'ASSIGNED',
  ESCALATED: 'ESCALATED',
  ESCALATION_ACKNOWLEDGED: 'ESCALATION_ACKNOWLEDGED',
  ADMIN_ASKED: 'ADMIN_ASKED',
  ADMIN_ANSWERED: 'ADMIN_ANSWERED',
  COMMENTED: 'COMMENTED',
  REOPENED: 'REOPENED',
  AUTO_CLOSED: 'AUTO_CLOSED',
})

export const NOTIFICATION_TYPE = Object.freeze({
  STATUS_CHANGED: 'STATUS_CHANGED',
  ASSIGNED: 'ASSIGNED',
  COMMENT: 'COMMENT',
  ESCALATED: 'ESCALATED',
  RESOLVED: 'RESOLVED',
  DEADLINE: 'DEADLINE',
})

// ── API error codes (§12) ───────────────────────────────────────────────────
export const ERROR_CODE = Object.freeze({
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_TRANSITION: 'INVALID_TRANSITION',
  NOT_ELIGIBLE: 'NOT_ELIGIBLE',
  LIMIT_REACHED: 'LIMIT_REACHED',
})

// ── Browser storage keys (§8.4, §11) ────────────────────────────────────────
export const STORAGE_KEY = Object.freeze({
  MOCK_DB: 'campusfix:mockdb:v1',
  TOKEN: 'campusfix:token',
})
