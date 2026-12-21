import { PHOTO_LIMITS } from '@/domain/constants.js'

/**
 * Downscales an image File so its longest edge is at most 1280 px (JPEG 0.8),
 * keeping localStorage data URLs compact in Phase 1 (README §7.2).
 * Returns the original File if the image is already small or canvas is unavailable.
 */
export async function downscaleImage(file) {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof Image === 'undefined' ||
    !file?.type?.startsWith('image/')
  ) {
    return file
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const { width, height } = img
        const longEdge = Math.max(width, height)
        if (longEdge <= PHOTO_LIMITS.MAX_LONG_EDGE_PX && file.type === 'image/jpeg') {
          URL.revokeObjectURL(objectUrl)
          resolve(file)
          return
        }
        const scale = longEdge > PHOTO_LIMITS.MAX_LONG_EDGE_PX
          ? PHOTO_LIMITS.MAX_LONG_EDGE_PX / longEdge
          : 1
        const targetWidth = Math.max(1, Math.round(width * scale))
        const targetHeight = Math.max(1, Math.round(height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = targetWidth
        canvas.height = targetHeight
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(objectUrl)
          resolve(file)
          return
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl)
            if (!blob) {
              resolve(file)
              return
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo'
            resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }))
          },
          'image/jpeg',
          PHOTO_LIMITS.JPEG_QUALITY,
        )
      } catch {
        URL.revokeObjectURL(objectUrl)
        resolve(file)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }
    img.src = objectUrl
  })
}
