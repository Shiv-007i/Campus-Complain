import { clearToken, http, setToken, unwrapData } from '@/services/http.js'

export async function login(credentials) {
  const result = unwrapData(await http.post('/auth/login', credentials))
  if (result?.token) setToken(result.token)
  return result
}

export async function fetchMe() {
  return unwrapData(await http.get('/auth/me'))
}

export async function logout() {
  try {
    await http.post('/auth/logout')
  } finally {
    clearToken()
  }
}
