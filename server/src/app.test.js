import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app.js'

const app = createApp()

describe('app setup (P2-01)', () => {
  it('answers the health check in the §12 envelope', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ data: { status: 'ok' } })
  })

  it('sets security headers with helmet', async () => {
    const res = await request(app).get('/api/health')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  it('allows the website origin with credentials and nobody else', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173')
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173')
    expect(ok.headers['access-control-allow-credentials']).toBe('true')
    const other = await request(app).get('/api/health').set('Origin', 'http://evil.test')
    // The header names only our website, so the browser blocks the other page.
    expect(other.headers['access-control-allow-origin']).not.toBe('http://evil.test')
  })

  it('returns 404 in the envelope for an unknown route', async () => {
    // Unknown paths under /api need a login first (401), so test one outside /api.
    const res = await request(app).get('/nope')
    expect(res.status).toBe(404)
    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND' })
  })

  it('returns 400 for a body that is not JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{bad json')
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
  })
})
