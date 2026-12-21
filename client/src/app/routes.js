/**
 * Route paths (README §13), named once so links never repeat a string.
 * Pages for most of these arrive in P1-15 onward.
 */
export const ROUTES = Object.freeze({
  LOGIN: '/login',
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
