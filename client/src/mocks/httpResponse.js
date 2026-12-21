/** Response and error helpers matching the §12 JSON envelope. */

export const ok = (data, meta) => ({
  status: 200,
  body: meta ? { data, meta } : { data },
})

export const created = (data) => ({
  status: 201,
  body: { data },
})

export const fail = (status, code, message, fields) => ({
  status,
  body: {
    error: fields ? { code, message, fields } : { code, message },
  },
})

export function parseBody(raw) {
  if (raw == null) return {}
  if (typeof FormData !== 'undefined' && raw instanceof FormData) {
    const out = {}
    for (const [key, value] of raw.entries()) {
      const normalizedKey = key.endsWith('[]') ? key.slice(0, -2) : key
      if (normalizedKey === 'photos') {
        if (!out.photos) out.photos = []
        out.photos.push(value)
      } else if (normalizedKey === 'consent') {
        out.consent = value === 'true' || value === true
      } else {
        out[normalizedKey] = value
      }
    }
    return out
  }
  if (typeof raw === 'string') {
    if (!raw.trim()) return {}
    try {
      return JSON.parse(raw)
    } catch {
      return {}
    }
  }
  return typeof raw === 'object' ? raw : {}
}

/**
 * Converts a File to a data URL so uploaded photos survive a reload (§7.2).
 * Falls back cleanly if FileReader is unavailable in a test environment.
 */
export function fileToDataUrl(file, fallbackCategoryId = 'OTHR') {
  if (typeof file === 'string') return Promise.resolve(file)
  if (typeof FileReader === 'undefined' || !(file instanceof Blob)) {
    return Promise.resolve(`demo:${fallbackCategoryId}`)
  }
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => resolve(`demo:${fallbackCategoryId}`)
    reader.readAsDataURL(file)
  })
}
