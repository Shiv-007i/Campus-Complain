import { http, unwrapData } from '@/services/http.js'

export async function getStaff() {
  return unwrapData(await http.get('/users/staff'))
}
