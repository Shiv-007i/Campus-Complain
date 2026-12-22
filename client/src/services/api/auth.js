import { clearToken, http, setToken, unwrapData } from '@/services/http.js'

export async function login(credentials) {
  const result = unwrapData(await http.post('/auth/login', credentials))
  // The server keeps its token in an httpOnly cookie and sends none here (README §11 rule 5).
  setToken(result.token ?? 'cookie-session')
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

export async function changePassword(body) {
  return unwrapData(await http.post('/auth/password', body))
}
