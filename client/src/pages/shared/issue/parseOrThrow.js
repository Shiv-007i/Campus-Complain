import { toFieldErrors } from '@/domain/schemas.js'

/** The data of a passed zod parse; otherwise throws its first message so ActionForm shows it. */
export function throwFirstError(parsed) {
  if (!parsed.success) {
    const fields = toFieldErrors(parsed.error)
    throw Object.assign(new Error(Object.values(fields)[0]), { fields })
  }
  return parsed.data
}
