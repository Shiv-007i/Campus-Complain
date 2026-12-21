import jwt from 'jsonwebtoken'
import { config } from '../config.js'

/*
 * The login session is a JWT kept in an httpOnly cookie (§9.2): page scripts can
 * never read it, so an XSS bug cannot steal it. SameSite=Lax stops other sites
 * from sending it with a POST, and CORS only allows our website.
 */
export const SESSION_COOKIE = 'campusfix_session'
const SESSION_DAYS = 7
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000
// Only this algorithm is accepted, so a token cannot pick a weaker one (alg confusion).
const JWT_ALGORITHM = 'HS256'

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProduction, // HTTPS only once deployed
  path: '/api',
})

/** The token carries the user id and their tokenVersion; logout raises the version. */
export function signSession(user) {
  return jwt.sign({ sub: user.id, ver: user.tokenVersion }, config.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: `${SESSION_DAYS}d`,
  })
}

/** Returns { sub, ver } or null when the token is missing, forged or expired. */
export function readSession(token) {
  if (!token) return null
  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: [JWT_ALGORITHM] })
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_MS })
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions())
}
