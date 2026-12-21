import { buildCategories } from '@/mocks/data/categories.js'
import { buildIssuesData } from '@/mocks/data/issues.js'
import { buildLocations } from '@/mocks/data/locations.js'
import { createRng } from '@/mocks/data/random.js'
import { buildUsers } from '@/mocks/data/users.js'

export const DEMO_SEED = 'campusfix-2026'

/**
 * Generates the entire deterministic Phase 1 demo dataset (README §8).
 * Passing the same `now` always returns identical records.
 */
export function createSeedData(now = new Date(), seed = DEMO_SEED) {
  const rng = createRng(seed)
  const categories = buildCategories()
  const locations = buildLocations()
  const users = buildUsers(rng)
  const { issues, events, comments, escalations, notifications, affected } = buildIssuesData({
    users,
    locations,
    now,
    rng,
  })

  return {
    categories,
    locations,
    users,
    issues,
    events,
    comments,
    escalations,
    notifications,
    affected,
    nextSequence: 101 + issues.length,
  }
}
