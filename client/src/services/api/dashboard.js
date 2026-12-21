import { http, unwrapData } from '@/services/http.js'

export async function getStudentDashboard() {
  return unwrapData(await http.get('/dashboard/student'))
}

export async function getCoordinatorDashboard() {
  return unwrapData(await http.get('/dashboard/coordinator'))
}
