import { http, unwrapData, unwrapEnvelope } from '@/services/http.js'

export async function listUsers(params) {
  return unwrapEnvelope(await http.get('/admin/users', { params }))
}
/** Creates an account, or changes one when an id is given. */
export async function saveUser({ id, ...body }) {
  return unwrapData(
    await (id ? http.patch(`/admin/users/${id}`, body) : http.post('/admin/users', body)),
  )
}
export async function resetUserPassword({ id, password }) {
  return unwrapData(await http.post(`/admin/users/${id}/password`, { password }))
}

export async function listAdminCategories() {
  return unwrapData(await http.get('/admin/categories'))
}
export async function createCategory(body) {
  return unwrapData(await http.post('/admin/categories', body))
}
export async function updateCategory({ id, ...body }) {
  return unwrapData(await http.patch(`/admin/categories/${id}`, body))
}

/** `kind` is blocks, floors or rooms. */
export async function savePlace({ kind, id, ...body }) {
  return unwrapData(
    await (id ? http.patch(`/admin/${kind}/${id}`, body) : http.post(`/admin/${kind}`, body)),
  )
}
export async function removePlace({ kind, id }) {
  return unwrapData(await http.delete(`/admin/${kind}/${id}`))
}
