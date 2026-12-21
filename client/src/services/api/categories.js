import { http, unwrapData } from '@/services/http.js'

export async function getCategories() {
  return unwrapData(await http.get('/categories'))
}
