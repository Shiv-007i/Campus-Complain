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

/**
 * Fields as multipart/form-data. A File inside a JSON body would arrive as `{}`,
 * so everything that carries a photo is sent this way (README §11 rule 3).
 */
function toFormData(payload) {
  const fd = new FormData()
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'photos' && Array.isArray(value)) {
      value.forEach((file) => fd.append('photos[]', file))
    } else if (value instanceof File) {
      fd.append(key, value)
    } else if (value !== undefined && value !== null) {
      fd.append(key, String(value))
    }
  })
  return fd
}

/** Accepts a plain object or FormData (multipart/form-data with photos[]). */
export async function createIssue(payload) {
  const body = payload instanceof FormData ? payload : toFormData(payload)
  return unwrapData(await http.post('/issues', body))
}

export async function editIssue(codeOrId, patch) {
  const body = patch.photos ? toFormData(patch) : patch
  return unwrapData(await http.patch(`/issues/${encodeURIComponent(codeOrId)}`, body))
}

export async function transitionIssue(codeOrId, payload) {
  const body = payload.photo ? toFormData(payload) : payload
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/transitions`, body))
}

export async function changePriority(codeOrId, payload) {
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/priority`, payload))
}

export async function getEscalationEligibility(codeOrId) {
  return unwrapData(
    await http.get(`/issues/${encodeURIComponent(codeOrId)}/escalation-eligibility`),
  )
}

/** `payload.kind` is an ESCALATION_KIND; the other fields are in ESCALATION_SCHEMAS. */
export async function escalateIssue(codeOrId, payload) {
  const body = payload.photo ? toFormData(payload) : payload
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/escalations`, body))
}

export async function ackEscalation(codeOrId, escId, answer) {
  return unwrapData(
    await http.post(
      `/issues/${encodeURIComponent(codeOrId)}/escalations/${encodeURIComponent(escId)}/ack`,
      answer,
    ),
  )
}

export async function addComment(codeOrId, body) {
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/comments`, { body }))
}

export async function toggleMeToo(codeOrId) {
  return unwrapData(await http.post(`/issues/${encodeURIComponent(codeOrId)}/me-too`))
}
