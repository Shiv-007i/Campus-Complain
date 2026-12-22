import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { adminRouter } from './admin.js'
import { analyticsRouter } from './analytics.js'
import { authRouter } from './auth.js'
import { issueActionsRouter } from './issueActions.js'
import { issuesRouter } from './issues.js'
import { notificationsRouter } from './notifications.js'
import { dashboardRouter } from './dashboard.js'
import { referenceRouter } from './reference.js'

/** Everything under /api. Each resource adds its own router here. */
export const apiRouter = Router()

apiRouter.get('/health', (_req, res) => {
  res.json({ data: { status: 'ok' } })
})
apiRouter.use('/auth', authRouter)

// Every route below needs a signed-in user (§11 rule 3).
apiRouter.use(requireAuth)
apiRouter.use(referenceRouter)
apiRouter.use('/issues', issuesRouter, issueActionsRouter)
apiRouter.use('/notifications', notificationsRouter)
apiRouter.use('/dashboard', dashboardRouter)
apiRouter.use('/analytics', analyticsRouter)
apiRouter.use('/admin', adminRouter)
