import request from 'supertest'
import { createApp } from '../app.js'

export const app = createApp()

export const DEMO = {
  STUDENT: ['2599900000001', 'Student@123'], // Aarav Mehta, the curated demo student
  STUDENT_2: ['2599900000002', 'Student@123'],
  COORDINATOR: ['CRD-001', 'Coord@123'], // Electrical
  COORDINATOR_5: ['CRD-005', 'Coord@123'], // IT, Classroom Equipment, Other
  STAFF: ['STF-001', 'Staff@123'],
  ADMIN: ['ADM-001', 'Admin@123'],
}

/** A Supertest agent that keeps cookies, signed in as one of the demo accounts. */
export async function signIn([identifier, password]) {
  const agent = request.agent(app)
  const res = await agent.post('/api/auth/login').send({ identifier, password })
  if (res.status !== 200) throw new Error(`Login failed for ${identifier}: ${res.status}`)
  return agent
}
