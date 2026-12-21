import { http, unwrapData } from '@/services/http.js'

export async function getLocations() {
  return unwrapData(await http.get('/locations'))
}
