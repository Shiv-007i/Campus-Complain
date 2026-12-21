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
  DESIGN: '/_design',
  DESIGN_ISSUE: '/_design/issue',
})

/** Student complaint detail, by human code (§13). */
export const studentComplaintPath = (code) => `${ROUTES.STUDENT_COMPLAINTS}/${code}`

/** Coordinator issue detail, by human code (§13). */
export const coordinatorIssuePath = (code) => `${ROUTES.COORDINATOR_ISSUES}/${code}`

/** Default home route per role (§3, §13). Staff/Admin views arrive in Phase 4. */
export function homePathForRole(role) {
  if (role === ROLE.STUDENT) return ROUTES.STUDENT_HOME
  if (role === ROLE.COORDINATOR) return ROUTES.COORDINATOR_HOME
  return ROUTES.COORDINATOR_HOME
}
