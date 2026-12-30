import { execSync } from 'node:child_process'
import { TEST_ENV } from './testEnv.js'

/** Before any test: create the test database and its indexes if needed. */
export default function setup() {
  execSync('npx prisma db push --skip-generate', {
    stdio: 'pipe',
    env: { ...process.env, ...TEST_ENV },
  })
}
