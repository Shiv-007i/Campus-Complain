import { ERROR_CODE, ROLE, WORK_STATUSES } from '@/domain/constants.js'
import { fail, ok } from '@/mocks/httpResponse.js'

export function handleGetCategories(db) {
  return ok(db.categories)
}

export function handleGetLocations(db) {
  return ok(db.locations)
}

export function handleGetStaff(db, viewer) {
  if (viewer.role !== ROLE.COORDINATOR && viewer.role !== ROLE.ADMIN) {
    return fail(403, ERROR_CODE.FORBIDDEN, 'Only coordinators and admins can view staff load.')
  }
  const staff = db.users
    .filter((u) => u.role === ROLE.STAFF)
    .map((member) => {
      const openAssignments = db.issues.filter(
        (i) => i.assigneeId === member.id && WORK_STATUSES.includes(i.status),
      ).length
      return {
        id: member.id,
        identifier: member.identifier,
        name: member.name,
        trade: member.trade,
        categoryIds: member.categoryIds,
        openAssignments,
      }
    })
  return ok(staff)
}
