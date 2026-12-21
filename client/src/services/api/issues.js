import { http, unwrapData, unwrapEnvelope } from '@/services/http.js'

/** Returns `{ data, meta }` so pagination has `total`, `page` and `pageSize`. */
export async function listIssues(params = {}) {
  return unwrapEnvelope(await http.get('/issues', { params }))
}

export async function getSimilarIssues({ categoryId, roomId }) {
  return unwrapData(await http.get('/issues/similar', { params: { categoryId, roomId } }))
}

export async function getIssue(codeOrId) {
  return unwrapData(await http.get(`/issues/${encodeURIComponent(codeOrId)}`))
}

/** Accepts a plain object or FormData (multipart/form-data with photos[]). */
export async function createIssue(payload) {
  let body = payload
  if (!(payload instanceof FormData)) {
    const fd = new FormData()
    Object.entries(payload).forEach(([key, value]) => {
      if (key === 'photos' && Array.isArray(value)) {
        value.forEach((file) => fd.append('photos[]', file))
      } else if (value !== undefined && value !== null) {
        fd.append(key, String(value))
      }
    })
    body = fd
  }
  return unwrapData(await http.post('/issues', body))
}

export async function editIssue(codeOrId, patch) {
  return unwrapData(await http.patch(`/issues/${encodeURIComponent(codeOrId)}`, patch))
}

export async function transitionIssue(codeOrId, payload) {
  return unwrapData(
    await http.post(`/issues/${encodeURIComponent(codeOrId)}/transitions`, payload),
  )
}

export async function getEscalationEligibility(codeOrId) {
  return unwrapData(
    await http.get(`/issues/${encodeURIComponent(codeOrId)}/escalation-eligibility`),
  )
}

export async function escalateIssue(codeOrId, reason) {
  return unwrapData(
    await http.post(`/issues/${encodeURIComponent(codeOrId)}/escalations`, { reason }),
  )
}

export async function ackEscalation(codeOrId, escId, note) {
  return unwrapData(
    await http.post(
      `/issues/${encodeURIComponent(codeOrId)}/escalations/${encodeURIComponent(escId)}/ack`,
      { note },
    ),
  )
}

export async function addComment(codeOrId, body) {
  return unwrapData(
    await http.post(`/issues/${encodeURIComponent(codeOrId)}/comments`, { body }),
  )
}

export async function toggleMeToo(codeOrId) {
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/me-too`))
}
