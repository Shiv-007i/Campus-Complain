import { http, unwrapData } from '@/services/http.js'

export async function getAnalytics(days) {
  return unwrapData(await http.get('/analytics', { params: { days } }))
}

/** The browser downloads this address itself; the session cookie goes with it. */
export const issuesCsvUrl = (days) =>
  http.getUri({ url: '/analytics/issues.csv', params: { days } })
