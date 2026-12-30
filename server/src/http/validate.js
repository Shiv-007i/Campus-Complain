import { toFieldErrors } from '@/domain/schemas.js'
import { validationError } from './errors.js'

const MAX_PAGE = 100_000

/** Search text for a Prisma `contains`, which MongoDB reads as a regular expression. */
export const readSearch = (value) =>
  String(value ?? '')
    .trim()
    .replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')

/** A page number from the query string: 1 when missing or nonsense. */
export const readPage = (value) => Math.min(MAX_PAGE, Math.max(1, Math.trunc(Number(value)) || 1))

/**
 * Runs one of the shared zod schemas (client/src/domain/schemas.js) on input.
 * Returns the cleaned data, or throws a 422 with one message per field (§12).
 */
export function parseOrThrow(schema, input) {
  const result = schema.safeParse(input ?? {})
  if (!result.success) throw validationError(toFieldErrors(result.error))
  return result.data
}
