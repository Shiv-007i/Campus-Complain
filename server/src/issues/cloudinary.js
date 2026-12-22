import { createHash } from 'node:crypto'

/*
 * Photo storage for the hosted site (README §7.2, P5-01): hosting disks are wiped
 * on every deploy, so photos go to Cloudinary through its plain HTTPS API.
 * CLOUDINARY_URL looks like cloudinary://<api key>:<api secret>@<cloud name>.
 */
const FOLDER = 'campusfix'

function account(cloudinaryUrl) {
  const { username, password, hostname } = new URL(cloudinaryUrl)
  return { key: username, secret: password, cloud: hostname }
}

/** Cloudinary's signature: the sorted parameters plus the secret, hashed. */
export function signParams(params, secret) {
  const text = Object.keys(params)
    .sort()
    .map((name) => `${name}=${params[name]}`)
    .join('&')
  return createHash('sha1')
    .update(text + secret)
    .digest('hex')
}

async function send(cloudinaryUrl, action, params, file) {
  const { key, secret, cloud } = account(cloudinaryUrl)
  const signed = { ...params, timestamp: Math.floor(Date.now() / 1000) }
  const form = new FormData()
  for (const [name, value] of Object.entries(signed)) form.append(name, String(value))
  form.append('api_key', key)
  form.append('signature', signParams(signed, secret))
  if (file) form.append('file', new Blob([file.buffer], { type: file.type }))
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/${action}`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(30_000),
  })
  if (!res.ok) throw new Error(`Cloudinary ${action} failed with status ${res.status}`)
  return res.json()
}

/** Stores one photo and returns its public https address. */
export async function uploadToCloudinary(cloudinaryUrl, file) {
  const result = await send(cloudinaryUrl, 'upload', { folder: FOLDER }, file)
  return result.secure_url
}

/** "campusfix/abc" from ".../upload/v123/campusfix/abc.jpg", or null for any other address. */
export function publicIdFromUrl(url) {
  if (!url.startsWith('https://res.cloudinary.com/')) return null
  return url.match(new RegExp(`/(${FOLDER}/[^/.]+)\\.\\w+$`))?.[1] ?? null
}

export const deleteFromCloudinary = (cloudinaryUrl, publicId) =>
  send(cloudinaryUrl, 'destroy', { public_id: publicId })
