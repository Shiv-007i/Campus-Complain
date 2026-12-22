import bcrypt from 'bcrypt'
import { Router } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import { changePasswordSchema } from '@/domain/adminSchemas.js'
import { loginSchema } from '@/domain/schemas.js'
import { clearSessionCookie, setSessionCookie, signSession } from '../auth/session.js'
import { VIEWER_INCLUDE, toViewer } from '../auth/userView.js'
import { config } from '../config.js'
import { prisma } from '../db.js'
import {
  ApiError,
  SERVER_ERROR_CODE,
  forbidden,
  unauthenticated,
  validationError,
} from '../http/errors.js'
import { parseOrThrow } from '../http/validate.js'
import { requireAuth } from '../middleware/auth.js'

export const authRouter = Router()

// One generic message, never a hint about which part was wrong (§13.1).
const WRONG_LOGIN = 'Roll number or password is incorrect.'
// Compared against when the identifier is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('campusfix-no-such-user', 10)

// Slows down password guessing: 10 failed tries per 15 minutes per account and IP,
// so one person's mistakes do not lock out a campus that shares one IP address.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)} ${String(req.viewer?.identifier ?? req.body?.identifier)
      .trim()
      .toUpperCase()
      .slice(0, 40)}`,
  skipSuccessfulRequests: true,
  skip: () => config.isTest,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(
      new ApiError(
        429,
        SERVER_ERROR_CODE.RATE_LIMITED,
        'Too many sign-in attempts. Wait 15 minutes and try again.',
      ),
    ),
})

authRouter.post('/login', loginLimiter, async (req, res) => {
  const { identifier, password } = parseOrThrow(loginSchema, req.body)
  const user = await prisma.user.findUnique({ where: { identifier }, include: VIEWER_INCLUDE })
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !matches) throw unauthenticated(WRONG_LOGIN)
  // Said only after a correct password, so it gives nothing away to a stranger.
  if (!user.active) throw forbidden('This account is switched off. Contact the admin office.')

  setSessionCookie(res, signSession(user))
  // The token stays in the cookie only; the body carries the user (README §11 rule 5).
  res.json({ data: { user: toViewer(user) } })
})

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ data: req.viewer })
})

/** Anyone may change their own password; every other device is signed out. */
authRouter.post('/password', requireAuth, loginLimiter, async (req, res) => {
  const { currentPassword, newPassword } = parseOrThrow(changePasswordSchema, req.body)
  const user = await prisma.user.findUnique({ where: { id: req.viewer.id } })
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw validationError({ currentPassword: 'This is not your current password' })
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10), tokenVersion: { increment: 1 } },
  })
  setSessionCookie(res, signSession(updated)) // this device stays signed in
  res.json({ data: { changed: true } })
})

authRouter.post('/logout', requireAuth, async (req, res) => {
  // Raising the version makes every token issued before now invalid, on every device.
  await prisma.user.update({
    where: { id: req.viewer.id },
    data: { tokenVersion: { increment: 1 } },
  })
  clearSessionCookie(res)
  res.json({ data: { loggedOut: true } })
})
