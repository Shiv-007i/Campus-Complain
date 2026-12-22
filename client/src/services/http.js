import axios from 'axios'
import { STORAGE_KEY } from '@/domain/constants.js'

/** True when requests go to the in-browser mock API instead of the server (README §11). */
export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'true') === 'true'
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

/** Normalized API error thrown by every service function (README §11 rule 2). */
export class ApiError extends Error {
  constructor({
    status = 0,
    code = 'UNKNOWN_ERROR',
    message = 'Something went wrong.',
    fields = null,
  }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export function getToken() {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY.TOKEN) : null
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY.TOKEN, token)
  } catch {
    // Ignore storage errors.
  }
}

export function clearToken() {
  try {
    if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY.TOKEN)
  } catch {
    // Ignore storage errors.
  }
}

/** Resets the demo database in mock mode so components never import mocks/. */
export async function resetMockDemoData() {
  if (!USE_MOCK) return
  const { resetDemoDb } = await import('@/mocks/db.js')
  resetDemoDb()
}

// The mock layer (seed data, handlers) loads on the first request instead of in the
// main bundle, so Phase 3 can drop it without touching anything else (README §11).
let mockAdapter = null
async function lazyMockAdapter(config) {
  if (!mockAdapter) {
    const { createMockAdapter } = await import('@/mocks/adapter.js')
    mockAdapter = createMockAdapter()
  }
  return mockAdapter(config)
}

export const http = axios.create({
  baseURL: BASE_URL,
  adapter: USE_MOCK ? lazyMockAdapter : undefined,
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (USE_MOCK && token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error instanceof ApiError) return Promise.reject(error)
    const status = error?.response?.status ?? 0
    const payload = error?.response?.data?.error
    if (payload) {
      return Promise.reject(
        new ApiError({
          status,
          code: payload.code ?? 'UNKNOWN_ERROR',
          message: payload.message ?? 'Request failed.',
          fields: payload.fields ?? null,
        }),
      )
    }
    return Promise.reject(
      new ApiError({
        status,
        code: 'NETWORK_ERROR',
        message: 'Could not reach the server. Check your connection and try again.',
      }),
    )
  },
)

/** Unwraps `{ data, meta }` envelope; returns `data`. */
export const unwrapData = (response) => response.data.data
export const unwrapEnvelope = (response) => response.data
