import { AxiosError } from 'axios'
import { ERROR_CODE } from '@/domain/constants.js'
import { getDb, takeSaveFailure } from '@/mocks/db.js'
import { handleLogin, handleLogout, handleMe } from '@/mocks/handlers/auth.js'
import { handleCoordinatorDashboard, handleStudentDashboard } from '@/mocks/handlers/dashboard.js'
import {
  handleAckEscalation,
  handleAddComment,
  handleChangePriority,
  handleCreateIssue,
  handleEditIssue,
  handleEscalate,
  handleGetEscalationEligibility,
  handleGetIssue,
  handleListIssues,
  handleSimilarIssues,
  handleToggleMeToo,
  handleTransition,
} from '@/mocks/handlers/issues.js'
import { handleGetCategories, handleGetLocations, handleGetStaff } from '@/mocks/handlers/meta.js'
import {
  handleGetNotifications,
  handleMarkAllRead,
  handleMarkRead,
} from '@/mocks/handlers/notifications.js'
import { fail, parseBody } from '@/mocks/httpResponse.js'

const DEFAULT_LATENCY = Number(import.meta.env?.VITE_MOCK_LATENCY_MS ?? 350)

function delay(ms) {
  if (!ms || ms <= 0) return Promise.resolve()
  const jitter = 0.6 + Math.random() * 0.8 // ±40% jitter (§11 rule 3)
  return new Promise((resolve) => setTimeout(resolve, Math.round(ms * jitter)))
}

function normalizePath(url = '') {
  const withoutOrigin = url.replace(/^https?:\/\/[^/]+/, '')
  const [pathname] = withoutOrigin.split('?')
  return pathname.replace(/^\/api(?=\/|$)/, '') || '/'
}

function parseQuery(url = '', configParams = {}) {
  const params = { ...configParams }
  const qIndex = url.indexOf('?')
  if (qIndex >= 0) {
    const sp = new URLSearchParams(url.slice(qIndex + 1))
    for (const [key, value] of sp.entries()) {
      params[key] = value
    }
  }
  return params
}

function extractBearer(headers = {}) {
  const raw =
    typeof headers.get === 'function'
      ? headers.get('Authorization')
      : (headers.Authorization ?? headers.authorization)
  if (!raw || typeof raw !== 'string') return null
  const match = /^Bearer\s+(.+)$/i.exec(raw.trim())
  return match ? match[1] : null
}

function buildAxiosResponse(config, status, data) {
  const response = {
    data,
    status,
    statusText: String(status),
    headers: { 'content-type': 'application/json' },
    config,
  }
  if (status >= 400) {
    const message = data?.error?.message ?? `Request failed with status ${status}`
    throw new AxiosError(message, AxiosError.ERR_BAD_REQUEST, config, null, response)
  }
  return response
}

async function routeRequest({ method, path, params, body, token, now }) {
  const db = getDb(now)

  if (params.mockError === '1' || params.mockError === true) {
    return fail(500, 'SERVER_ERROR', 'Simulated network failure. Please try again.')
  }

  // Public auth route
  if (method === 'POST' && path === '/auth/login') {
    return handleLogin(db, body)
  }

  // All remaining routes require a valid Bearer token (§11 rule 3).
  const userId = token ? db.tokens[token] : null
  const viewer = userId ? db.users.find((u) => u.id === userId) : null
  if (!viewer) {
    return fail(401, ERROR_CODE.UNAUTHENTICATED, 'Please sign in to continue.')
  }

  if (method === 'GET' && path === '/auth/me') return handleMe(db, viewer)
  if (method === 'POST' && path === '/auth/logout') return handleLogout(db, viewer, token)

  if (method === 'GET' && path === '/categories') return handleGetCategories(db)
  if (method === 'GET' && path === '/locations') return handleGetLocations(db)
  if (method === 'GET' && path === '/users/staff') return handleGetStaff(db, viewer)

  if (method === 'GET' && path === '/issues/similar') {
    return handleSimilarIssues(db, viewer, params, now)
  }
  if (method === 'GET' && path === '/issues') return handleListIssues(db, viewer, params, now)
  if (method === 'POST' && path === '/issues') return handleCreateIssue(db, viewer, body, now)

  let m
  if ((m = /^\/issues\/([^/]+)\/transitions$/.exec(path)) && method === 'POST') {
    return handleTransition(db, viewer, decodeURIComponent(m[1]), body, now)
  }
  if ((m = /^\/issues\/([^/]+)\/escalation-eligibility$/.exec(path)) && method === 'GET') {
    return handleGetEscalationEligibility(db, viewer, decodeURIComponent(m[1]), now)
  }
  if ((m = /^\/issues\/([^/]+)\/escalations\/([^/]+)\/ack$/.exec(path)) && method === 'POST') {
    return handleAckEscalation(
      db,
      viewer,
      decodeURIComponent(m[1]),
      decodeURIComponent(m[2]),
      body,
      now,
    )
  }
  if ((m = /^\/issues\/([^/]+)\/escalations$/.exec(path)) && method === 'POST') {
    return handleEscalate(db, viewer, decodeURIComponent(m[1]), body, now)
  }
  if ((m = /^\/issues\/([^/]+)\/priority$/.exec(path)) && method === 'POST') {
    return handleChangePriority(db, viewer, decodeURIComponent(m[1]), body, now)
  }
  if ((m = /^\/issues\/([^/]+)\/comments$/.exec(path)) && method === 'POST') {
    return handleAddComment(db, viewer, decodeURIComponent(m[1]), body, now)
  }
  if ((m = /^\/issues\/([^/]+)\/me-too$/.exec(path)) && method === 'POST') {
    return handleToggleMeToo(db, viewer, decodeURIComponent(m[1]), now)
  }
  if ((m = /^\/issues\/([^/]+)$/.exec(path))) {
    const id = decodeURIComponent(m[1])
    if (method === 'GET') return handleGetIssue(db, viewer, id)
    if (method === 'PATCH') return handleEditIssue(db, viewer, id, body, now)
  }

  if (method === 'GET' && path === '/notifications') return handleGetNotifications(db, viewer)
  if (method === 'POST' && path === '/notifications/read-all') return handleMarkAllRead(db, viewer)
  if ((m = /^\/notifications\/([^/]+)\/read$/.exec(path)) && method === 'POST') {
    return handleMarkRead(db, viewer, decodeURIComponent(m[1]))
  }

  if (method === 'GET' && path === '/dashboard/student') {
    return handleStudentDashboard(db, viewer, now)
  }
  if (method === 'GET' && path === '/dashboard/coordinator') {
    return handleCoordinatorDashboard(db, viewer, now)
  }

  return fail(404, ERROR_CODE.NOT_FOUND, `No mock route for ${method} ${path}`)
}

export function createMockAdapter({ latencyMs = DEFAULT_LATENCY, getNow = () => new Date() } = {}) {
  return async function mockAdapter(config) {
    await delay(latencyMs)
    const method = String(config.method ?? 'get').toUpperCase()
    const path = normalizePath(config.url)
    const params = parseQuery(config.url, config.params)
    const body = parseBody(config.data)
    const token = extractBearer(config.headers)
    takeSaveFailure() // start each request with a clean flag
    let { status, body: payload } = await routeRequest({
      method,
      path,
      params,
      body,
      token,
      now: getNow(),
    })
    // A change that could not be saved would be gone after a reload: say so (README §11).
    if (method !== 'GET' && status < 400 && takeSaveFailure()) {
      ;({ status, body: payload } = fail(
        409,
        ERROR_CODE.LIMIT_REACHED,
        'Demo storage is full, so this change will be lost on reload. Use "Reset demo data" in the user menu.',
      ))
    }
    return buildAxiosResponse(config, status, payload)
  }
}
