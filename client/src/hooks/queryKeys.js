export const queryKeys = {
  me: ['auth', 'me'],
  categories: ['categories'],
  locations: ['locations'],
  staff: ['users', 'staff'],
  issues: (params = {}) => ['issues', 'list', params],
  similarIssues: (categoryId, roomId) => ['issues', 'similar', categoryId, roomId],
  issue: (codeOrId) => ['issues', 'detail', codeOrId],
  escalationEligibility: (codeOrId) => ['issues', 'escalation-eligibility', codeOrId],
  notifications: ['notifications'],
  studentDashboard: ['dashboard', 'student'],
  coordinatorDashboard: ['dashboard', 'coordinator'],
}
