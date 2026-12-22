import { afterEach, describe, expect, it, vi } from 'vitest'
import { config } from '../config.js'
import { publicIdFromUrl, signParams } from './cloudinary.js'
import { deletePhotoFiles, savePhotos } from './photos.js'

const STORED = 'https://res.cloudinary.com/demo/image/upload/v17/campusfix/abc123.jpg'
const photo = (name) => ({ type: 'image/jpeg', ext: 'jpg', buffer: Buffer.from(name) })

describe('Cloudinary photo storage (P5-01)', () => {
  afterEach(() => {
    config.cloudinaryUrl = ''
    vi.unstubAllGlobals()
  })

  it('signs like the example in the Cloudinary documentation', () => {
    const params = {
      timestamp: 1315060510,
      public_id: 'sample_image',
      eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop',
    }
    expect(signParams(params, 'abcd')).toBe('bfd09f95f331f558cbd1320e67aa8d488770583e')
  })

  it('uploads and deletes with the account from CLOUDINARY_URL', async () => {
    config.cloudinaryUrl = 'cloudinary://key:secret@demo'
    const fetchMock = vi.fn(async () => Response.json({ secure_url: STORED }))
    vi.stubGlobal('fetch', fetchMock)

    expect(await savePhotos([photo('a')])).toEqual([STORED])
    await deletePhotoFiles([STORED, 'demo:ELEC'])

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.cloudinary.com/v1_1/demo/image/upload',
      'https://api.cloudinary.com/v1_1/demo/image/destroy',
    ])
    expect(fetchMock.mock.calls[1][1].body.get('public_id')).toBe('campusfix/abc123')
  })

  it('removes the photos already stored when a later one fails', async () => {
    config.cloudinaryUrl = 'cloudinary://key:secret@demo'
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ secure_url: STORED }))
      .mockResolvedValueOnce(new Response('', { status: 500 }))
      .mockResolvedValueOnce(Response.json({ result: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(savePhotos([photo('a'), photo('b')])).rejects.toThrow('status 500')
    expect(fetchMock.mock.calls[2][0]).toMatch(/destroy$/)
  })

  it('never touches an address that is not ours', () => {
    expect(publicIdFromUrl('https://example.com/campusfix/abc.jpg')).toBeNull()
  })
})
