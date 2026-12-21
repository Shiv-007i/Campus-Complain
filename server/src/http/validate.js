import { toFieldErrors } from '@/domain/schemas.js'
import { validationError } from './errors.js'

/**
 * Runs one of the shared zod schemas (client/src/domain/schemas.js) on input.
 * Returns the cleaned data, or throws a 422 with one message per field (§12).
 */
export function parseOrThrow(schema, input) {
  const result = schema.safeParse(input ?? {})
  if (!result.success) throw validationError(toFieldErrors(result.error))
  return result.data
}
