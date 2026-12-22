import { createApp } from './app.js'
import { config } from './config.js'
import { startJobs } from './jobs.js'

// Refuse to start with a weak or missing secret: anyone could forge logins.
if (config.jwtSecret.length < 32) {
  console.error('JWT_SECRET must be set in server/.env and be at least 32 characters long.')
  process.exit(1)
}

createApp().listen(config.port, () => {
  console.info(`CampusFix API listening on http://localhost:${config.port}/api`)
  startJobs()
})
