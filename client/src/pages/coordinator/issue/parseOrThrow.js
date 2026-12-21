import { toFieldErrors } from '@/domain/schemas.js'

/** The data of a passed zod parse; otherwise throws its first message so ActionForm shows it. */
export function throwFirstError(parsed) {
  if (!parsed.success) throw new Error(Object.values(toFieldErrors(parsed.error))[0])
  return parsed.data
}
