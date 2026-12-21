import {
  EVENT_TYPE as E,
  ISSUE_STATUS as S,
  NOTIFICATION_TYPE as N,
  STORAGE_KEY,
  SYSTEM_ROLE,
} from '@/domain/constants.js'
import { canTransition } from '@/domain/lifecycle.js'
import { createSeedData } from '@/mocks/data/seed.js'

let memoryDb = null

function safeStorage() {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null
  } catch {
    return null
  }
}

/** Lazy auto-close (§4.3): any RESOLVED issue older than 72 h becomes CLOSED. */
function applyAutoClose(db, now = new Date()) {
  const systemActor = { role: SYSTEM_ROLE }
  let changed = false
  for (const issue of db.issues) {
    if (issue.status !== S.RESOLVED || !issue.resolvedAt) continue
    if (!canTransition(issue, S.CLOSED, systemActor, now).allowed) continue

    const nowIso = now.toISOString()
    issue.status = S.CLOSED
    issue.closedAt = nowIso
    issue.updatedAt = nowIso
    db.events.push({
      id: `ev_${db.events.length + 1}`,
      issueId: issue.id,
      type: E.AUTO_CLOSED,
      fromStatus: S.RESOLVED,
      toStatus: S.CLOSED,
      actor: { role: SYSTEM_ROLE },
      note: 'Closed automatically after 72 hours with no reporter response.',
      createdAt: nowIso,
    })
    db.notifications.push({
      id: `ntf_${db.notifications.length + 1}`,
      userId: issue.reporterId,
      type: N.STATUS_CHANGED,
      issueId: issue.id,
      title: 'Complaint closed automatically',
      body: `${issue.code} was closed because 72 h passed after resolution.`,
      read: false,
      createdAt: nowIso,
    })
    changed = true
  }
  return changed
}

function hydrate(now = new Date()) {
  const store = safeStorage()
  if (store) {
    try {
      const raw = store.getItem(STORAGE_KEY.MOCK_DB)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && Array.isArray(parsed.issues) && Array.isArray(parsed.users)) {
          if (!parsed.tokens) parsed.tokens = {}
          return parsed
        }
      }
    } catch {
      // Corrupt or unreadable storage falls back to a clean seed.
    }
  }
  const seeded = createSeedData(now)
  return { ...seeded, tokens: {} }
}

// Set when a write to localStorage fails (usually the ~5 MB quota, photos are stored
// inline). The adapter turns it into an error so a change is never lost silently.
let saveFailed = false

/** True if a save failed since the last call; clears the flag. */
export function takeSaveFailure() {
  const failed = saveFailed
  saveFailed = false
  return failed
}

export function saveDb(db = memoryDb) {
  if (!db) return
  const store = safeStorage()
  if (!store) return
  try {
    store.setItem(STORAGE_KEY.MOCK_DB, JSON.stringify(db))
  } catch {
    saveFailed = true
  }
}

export function getDb(now = new Date()) {
  if (!memoryDb) {
    memoryDb = hydrate(now)
    saveDb(memoryDb)
  }
  if (applyAutoClose(memoryDb, now)) {
    saveDb(memoryDb)
  }
  return memoryDb
}

export function resetDemoDb(now = new Date()) {
  const store = safeStorage()
  if (store) {
    try {
      store.removeItem(STORAGE_KEY.MOCK_DB)
    } catch {
      // Ignore storage errors.
    }
  }
  memoryDb = { ...createSeedData(now), tokens: {} }
  saveDb(memoryDb)
  return memoryDb
}

/** Test helper: clears only the in-memory cache so the next getDb reads localStorage. */
export function clearDbMemoryCache() {
  memoryDb = null
}
