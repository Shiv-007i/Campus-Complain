import { execSync } from 'node:child_process'
import { TEST_ENV } from './testEnv.js'

/** Before any test: create the test database if needed and apply every migration. */
export default function setup() {
  execSync('npx prisma migrate deploy', { stdio: 'pipe', env: { ...process.env, ...TEST_ENV } })
}
