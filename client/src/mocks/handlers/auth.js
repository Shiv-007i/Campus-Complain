import { ERROR_CODE } from '@/domain/constants.js'
import { loginSchema, toFieldErrors } from '@/domain/schemas.js'
import { saveDb } from '@/mocks/db.js'
import { publicUser } from '@/mocks/handlers/helpers.js'
import { fail, ok } from '@/mocks/httpResponse.js'

let tokenCounter = 1

export function handleLogin(db, body) {
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return fail(
      422,
      ERROR_CODE.VALIDATION_ERROR,
      'Please fix the highlighted fields.',
      toFieldErrors(parsed.error),
    )
  }

  const { identifier, password } = parsed.data
  const user = db.users.find((u) => u.identifier === identifier)
  if (!user || user.password !== password) {
    // One generic message so we never leak which field failed (§13.1).
    return fail(401, ERROR_CODE.UNAUTHENTICATED, 'Roll number or password is incorrect.')
  }

  const token = `mock_${user.id}_${Date.now()}_${tokenCounter++}`
  db.tokens[token] = user.id
  saveDb(db)
  return ok({ token, user: publicUser(user) })
}

export function handleMe(_db, viewer) {
  return ok(publicUser(viewer))
}

export function handleLogout(db, _viewer, token) {
  if (token && db.tokens[token]) {
    delete db.tokens[token]
    saveDb(db)
  }
  return ok({ loggedOut: true })
}
