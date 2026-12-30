import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import path from 'node:path'
import { SESSION_COOKIE, readSession } from './auth/session.js'
import { config } from './config.js'
import { ApiError, SERVER_ERROR_CODE } from './http/errors.js'
import { errorHandler, notFoundHandler, rejectNul } from './middleware/errorHandler.js'
import { apiRouter } from './routes/index.js'

const FIFTEEN_MINUTES = 15 * 60 * 1000

/** Builds the Express app. Kept apart from listen() so tests can call it with Supertest. */
export function createApp() {
  const app = express()

  // Behind a hosting proxy (Render/Railway) the real client IP is in X-Forwarded-For.
  if (config.isProduction) app.set('trust proxy', 1)

  app.use(helmet())
  // Only our website may call the API, and it may send the login cookie.
  app.use(cors({ origin: config.clientOrigin, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.use(
    '/api',
    rateLimit({
      windowMs: FIFTEEN_MINUTES,
      // An open page asks for alerts every 10 s and for its lists every 30 s.
      limit: 3000,
      // Per signed-in person: a whole campus can share one IP address.
      keyGenerator: (req) =>
        readSession(req.cookies[SESSION_COOKIE])?.sub ?? ipKeyGenerator(req.ip),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      skip: () => config.isTest,
      handler: (_req, _res, next) =>
        next(
          new ApiError(
            429,
            SERVER_ERROR_CODE.RATE_LIMITED,
            'Too many requests. Wait a few minutes and try again.',
          ),
        ),
    }),
  )

  // Uploaded photos (D-021). The website runs on another origin, so allow it to show them.
  app.use(
    '/uploads',
    express.static(path.resolve(config.uploadDir), {
      fallthrough: false,
      setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'),
    }),
  )
  app.use('/api', rejectNul, apiRouter)
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
