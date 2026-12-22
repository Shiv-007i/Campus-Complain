import { ROLE } from '@/domain/constants.js'

/**
 * Route paths (README §13), named once so links never repeat a string.
 */
export const ROUTES = Object.freeze({
  LOGIN: '/login',
  FORBIDDEN: '/403',
  STUDENT_HOME: '/student',
  STUDENT_REPORT: '/student/report',
  STUDENT_COMPLAINTS: '/student/complaints',
  STUDENT_NOTIFICATIONS: '/student/notifications',
  COORDINATOR_HOME: '/coordinator',
  COORDINATOR_ISSUES: '/coordinator/issues',
  COORDINATOR_NOTIFICATIONS: '/coordinator/notifications',
  STAFF_HOME: '/staff',
  ADMIN_HOME: '/admin',
  DESIGN: '/_design',
  DESIGN_ISSUE: '/_design/issue',
})

/** Student complaint detail, by human code (§13). */
export const studentComplaintPath = (code) => `${ROUTES.STUDENT_COMPLAINTS}/${code}`

/** Coordinator issue detail, by human code (§13). */
export const coordinatorIssuePath = (code) => `${ROUTES.COORDINATOR_ISSUES}/${code}`

/** Issue page and notifications page for each role that has them. */
export function issuePathForRole(role, code) {
  return role === ROLE.STUDENT ? studentComplaintPath(code) : coordinatorIssuePath(code)
}
export const NOTIFICATIONS_PATH = Object.freeze({
  [ROLE.STUDENT]: ROUTES.STUDENT_NOTIFICATIONS,
  [ROLE.COORDINATOR]: ROUTES.COORDINATOR_NOTIFICATIONS,
})

/** Default home route per role (§3, §13). Staff and admin get their own placeholder home (D-015). */
export function homePathForRole(role) {
  if (role === ROLE.STUDENT) return ROUTES.STUDENT_HOME
  if (role === ROLE.STAFF) return ROUTES.STAFF_HOME
  if (role === ROLE.ADMIN) return ROUTES.ADMIN_HOME
  return ROUTES.COORDINATOR_HOME
}
