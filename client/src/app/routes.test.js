import { ROUTES, homePathForRole } from '@/app/routes.js'
import { ROLE } from '@/domain/constants.js'

describe('homePathForRole', () => {
  it.each([
    [ROLE.STUDENT, ROUTES.STUDENT_HOME],
    [ROLE.COORDINATOR, ROUTES.COORDINATOR_HOME],
    // D-015: staff and admin never land on the coordinator pages.
    [ROLE.STAFF, ROUTES.STAFF_HOME],
    [ROLE.ADMIN, ROUTES.ADMIN_HOME],
  ])('sends %s to %s', (role, path) => {
    expect(homePathForRole(role)).toBe(path)
  })
})
