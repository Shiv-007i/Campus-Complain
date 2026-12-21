import { Router } from 'express'
import { authRouter } from './auth.js'

/** Everything under /api. Each resource adds its own router here. */
export const apiRouter = Router()

apiRouter.get('/health', (_req, res) => {
  res.json({ data: { status: 'ok' } })
})
apiRouter.use('/auth', authRouter)
