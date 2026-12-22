import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import { PHOTO_LIMITS } from '@/domain/constants.js'
import { config } from '../config.js'
import { badRequest, validationError } from '../http/errors.js'
import { deleteFromCloudinary, publicIdFromUrl, uploadToCloudinary } from './cloudinary.js'

/*
 * Photo uploads (§7.2, D-021). Multer keeps files in memory; nothing is written
 * to disk until the whole request has passed validation, so a rejected report
 * never leaves stray files behind.
 */
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PHOTO_LIMITS.MAX_BYTES, files: PHOTO_LIMITS.MAX, fields: 30 },
}).any()

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: `Each photo must be ${PHOTO_LIMITS.MAX_BYTES / (1024 * 1024)} MB or smaller`,
  LIMIT_FILE_COUNT: `Add at most ${PHOTO_LIMITS.MAX} photos`,
}

/** Middleware: reads multipart/form-data (JSON requests pass straight through). */
export function acceptPhotos(req, res, next) {
  memoryUpload(req, res, (err) => {
    if (!err) return next()
    if (err instanceof multer.MulterError) {
      const message = MULTER_MESSAGES[err.code] ?? 'The photo upload could not be read.'
      return next(validationError({ photos: message }, message))
    }
    return next(badRequest('The upload could not be read.'))
  })
}

// The first bytes of each allowed format. The browser's claimed type is not
// trusted: a renamed .exe would claim image/jpeg.
const SIGNATURES = [
  { type: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    type: 'image/png',
    ext: 'png',
    test: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  },
  {
    type: 'image/webp',
    ext: 'webp',
    test: (b) =>
      b.subarray(0, 4).toString('latin1') === 'RIFF' &&
      b.subarray(8, 12).toString('latin1') === 'WEBP',
  },
]

/** A Multer file in the shape the shared zod photo schema checks: { type, size }. */
function toFileLike(file) {
  const match = SIGNATURES.find((s) => s.test(file.buffer))
  return {
    type: match?.type ?? 'application/octet-stream',
    size: file.size,
    ext: match?.ext,
    buffer: file.buffer,
  }
}

/**
 * The request body with multipart quirks removed: "photos[]" becomes photos
 * (an array of file-likes), "photo" a single one, and "true"/"false" booleans.
 * Photos come only from uploaded files: photos described in the body would skip
 * the image check above and could write any file to the disk.
 */
export function readBody(req) {
  const body = {}
  for (const [key, value] of Object.entries(req.body ?? {})) {
    const name = key.endsWith('[]') ? key.slice(0, -2) : key
    if (name === 'photos' || name === 'photo') continue
    // A form upload turns each line break into two characters, which would break the length limits.
    const plain = typeof value === 'string' ? value.replaceAll('\r\n', '\n') : value
    body[name] = plain === 'true' ? true : plain === 'false' ? false : plain
  }
  const files = req.files ?? []
  const photos = files.filter((f) => f.fieldname.replace('[]', '') === 'photos').map(toFileLike)
  const photo = files.find((f) => f.fieldname === 'photo')
  if (photos.length > 0) body.photos = photos
  if (photo) body.photo = toFileLike(photo)
  return body
}

/** Stores validated photos, on Cloudinary when it is set up and on disk otherwise; returns their URLs. */
export async function savePhotos(fileLikes) {
  if (config.cloudinaryUrl) {
    const stored = []
    try {
      for (const file of fileLikes)
        stored.push(await uploadToCloudinary(config.cloudinaryUrl, file))
    } catch (err) {
      await deletePhotoFiles(stored) // all photos or none
      throw err
    }
    return stored
  }
  const dir = path.resolve(config.uploadDir, 'issues')
  await mkdir(dir, { recursive: true })
  const urls = []
  for (const file of fileLikes) {
    const name = `${randomUUID()}.${file.ext}`
    await writeFile(path.join(dir, name), file.buffer)
    urls.push(`/uploads/issues/${name}`)
  }
  return urls
}

/** Best-effort removal of files we stored (seed photos such as "demo:ELEC" are skipped). */
export async function deletePhotoFiles(urls) {
  for (const url of urls) {
    const publicId = config.cloudinaryUrl && publicIdFromUrl(url)
    if (publicId) await deleteFromCloudinary(config.cloudinaryUrl, publicId).catch(() => {})
    if (!url.startsWith('/uploads/issues/')) continue
    await unlink(path.resolve(config.uploadDir, 'issues', path.basename(url))).catch(() => {})
  }
}
