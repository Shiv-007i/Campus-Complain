import { ROLE } from '@/domain/constants.js'

/**
 * Route paths (README §13), named once so links never repeat a string.
 */
export const ROUTES = Object.freeze({
  LOGIN: '/login',
  LOGIN_STUDENT: '/login/student',
  LOGIN_COORDINATOR: '/login/coordinator',
  LOGIN_STAFF: '/login/staff',
  LOGIN_ADMIN: '/login/admin',
  FORBIDDEN: '/403',
  STUDENT_HOME: '/student',
  STUDENT_REPORT: '/student/report',
  STUDENT_COMPLAINTS: '/student/complaints',
  STUDENT_NOTIFICATIONS: '/student/notifications',
  COORDINATOR_HOME: '/coordinator',
  COORDINATOR_ISSUES: '/coordinator/issues',
  COORDINATOR_NOTIFICATIONS: '/coordinator/notifications',
  COORDINATOR_ANALYTICS: '/coordinator/analytics',
  STAFF_HOME: '/staff',
  STAFF_ISSUES: '/staff/issues',
  STAFF_NOTIFICATIONS: '/staff/notifications',
  ADMIN_HOME: '/admin',
  ADMIN_ISSUES: '/admin/issues',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_PEOPLE: '/admin/people',
  ADMIN_CAMPUS: '/admin/campus',
  ADMIN_NOTIFICATIONS: '/admin/notifications',
  DESIGN: '/_design',
  DESIGN_ISSUE: '/_design/issue',
})

/** Student complaint detail, by human code (§13). */
export const studentComplaintPath = (code) => `${ROUTES.STUDENT_COMPLAINTS}/${code}`

/** Issue page and notifications page for each role that has them. */
export const ISSUES_PATH = Object.freeze({
  [ROLE.STUDENT]: ROUTES.STUDENT_COMPLAINTS,
  [ROLE.COORDINATOR]: ROUTES.COORDINATOR_ISSUES,
  [ROLE.STAFF]: ROUTES.STAFF_ISSUES,
  [ROLE.ADMIN]: ROUTES.ADMIN_ISSUES,
})
export const issuePathForRole = (role, code) => `${ISSUES_PATH[role]}/${code}`
export const NOTIFICATIONS_PATH = Object.freeze({
  [ROLE.STUDENT]: ROUTES.STUDENT_NOTIFICATIONS,
  [ROLE.COORDINATOR]: ROUTES.COORDINATOR_NOTIFICATIONS,
  [ROLE.STAFF]: ROUTES.STAFF_NOTIFICATIONS,
  [ROLE.ADMIN]: ROUTES.ADMIN_NOTIFICATIONS,
})

/** Each role signs in on its own page; ROUTES.LOGIN is where people choose one. */
export const LOGIN_PATH = Object.freeze({
  [ROLE.STUDENT]: ROUTES.LOGIN_STUDENT,
  [ROLE.COORDINATOR]: ROUTES.LOGIN_COORDINATOR,
  [ROLE.STAFF]: ROUTES.LOGIN_STAFF,
  [ROLE.ADMIN]: ROUTES.LOGIN_ADMIN,
})

/** Default home route per role (§3, §13). */
export function homePathForRole(role) {
  if (role === ROLE.STUDENT) return ROUTES.STUDENT_HOME
  if (role === ROLE.STAFF) return ROUTES.STAFF_HOME
  if (role === ROLE.ADMIN) return ROUTES.ADMIN_HOME
  return ROUTES.COORDINATOR_HOME
}
