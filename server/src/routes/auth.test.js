import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prisma } from '../db.js'
import { seedDatabase } from '../seed/seedDatabase.js'
import { DEMO, app, signIn } from '../test/helpers.js'

beforeAll(() => seedDatabase(prisma))
afterAll(() => prisma.$disconnect())

describe('auth (P2-03)', () => {
  it('logs in, sets an httpOnly cookie and returns the user without secrets', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: '2599900000001', password: 'Student@123' })
    expect(res.status).toBe(200)
    expect(res.body.data.user).toMatchObject({ name: 'Aarav Mehta', role: 'STUDENT' })
    expect(res.body.data.user.passwordHash).toBeUndefined()
    expect(res.body.data.token).toBeUndefined()
    const cookie = res.headers['set-cookie'][0]
    expect(cookie).toMatch(/^campusfix_session=/)
    expect(cookie).toMatch(/HttpOnly/)
    expect(cookie).toMatch(/SameSite=Lax/)
  })

  it('gives the same generic message for a wrong password and an unknown user', async () => {
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ identifier: '2599900000001', password: 'nope' })
    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ identifier: '2599900000999', password: 'Student@123' })
    expect(wrong.status).toBe(401)
    expect(unknown.status).toBe(401)
    expect(wrong.body.error.message).toBe('Roll number or password is incorrect.')
    expect(unknown.body.error.message).toBe(wrong.body.error.message)
  })

  it('rejects a badly formed identifier with 422 field errors', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'abc', password: 'x' })
    expect(res.status).toBe(422)
    expect(res.body.error.fields.identifier).toBeTruthy()
  })

  it('returns the current user from the cookie, and 401 without one', async () => {
    const agent = await signIn(DEMO.COORDINATOR)
    const me = await agent.get('/api/auth/me')
    expect(me.status).toBe(200)
    expect(me.body.data).toMatchObject({ identifier: 'CRD-001', categoryIds: ['ELEC'] })
    expect((await request(app).get('/api/auth/me')).status).toBe(401)
  })

  it('refuses a forged token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'campusfix_session=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdHVfMDAxIn0.forged')
    expect(res.status).toBe(401)
  })

  it('logout invalidates the old token, even if someone kept a copy', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'STF-001', password: 'Staff@123' })
    const stolen = login.headers['set-cookie'][0].split(';')[0]
    const out = await request(app).post('/api/auth/logout').set('Cookie', stolen)
    expect(out.status).toBe(200)
    expect(out.headers['set-cookie'][0]).toMatch(/campusfix_session=;/)
    expect((await request(app).get('/api/auth/me').set('Cookie', stolen)).status).toBe(401)
  })
})
