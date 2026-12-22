import { SESSION_COOKIE, readSession } from '../auth/session.js'
import { VIEWER_INCLUDE, toViewer } from '../auth/userView.js'
import { prisma } from '../db.js'
import { forbidden, unauthenticated } from '../http/errors.js'

/**
 * Lets the request through only with a valid session cookie, and puts the
 * signed-in user on req.viewer (§11 rule 3). The user is read from the database
 * on every request, so a logout (tokenVersion raised) takes effect at once.
 */
export async function requireAuth(req, _res, next) {
  const session = readSession(req.cookies?.[SESSION_COOKIE])
  if (!session) throw unauthenticated()

  const user = await prisma.user.findUnique({ where: { id: session.sub }, include: VIEWER_INCLUDE })
  if (!user || !user.active || user.tokenVersion !== session.ver) throw unauthenticated()

  req.viewer = toViewer(user)
  next()
}

/** Use after requireAuth: only the listed roles may continue. */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.viewer.role)) throw forbidden()
    next()
  }
