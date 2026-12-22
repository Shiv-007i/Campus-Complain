import { PHOTO_LIMITS } from '@/domain/constants.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

/**
 * Shrinks newly chosen photos (README §7.2). Invalid files are kept as they are,
 * so the shared schema reports the exact reason next to the field.
 */
export async function preparePhotos(files) {
  const prepared = []
  for (const file of files) {
    const valid = PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
    prepared.push(valid ? await downscaleImage(file) : file)
  }
  return prepared
}
