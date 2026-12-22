import { ERROR_CODE } from '@/domain/constants.js'

// Codes the server needs on top of the §12 list (which covers business errors only).
export const SERVER_ERROR_CODE = {
  RATE_LIMITED: 'RATE_LIMITED',
  SERVER_ERROR: 'SERVER_ERROR',
}

const VALIDATION_MESSAGE = 'Please fix the highlighted fields.'

/**
 * An error the client is meant to see. The error handler turns it into the
 * §12 envelope: { error: { code, message, fields? } }.
 */
export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export const badRequest = (message) => new ApiError(400, ERROR_CODE.VALIDATION_ERROR, message)
export const unauthenticated = (message = 'Please sign in to continue.') =>
  new ApiError(401, ERROR_CODE.UNAUTHENTICATED, message)

export const forbidden = (message = 'You do not have permission to do this.') =>
  new ApiError(403, ERROR_CODE.FORBIDDEN, message)

export const notFound = (message = 'Not found.') => new ApiError(404, ERROR_CODE.NOT_FOUND, message)

export const validationError = (fields, message = VALIDATION_MESSAGE) =>
  new ApiError(422, ERROR_CODE.VALIDATION_ERROR, message, fields)

export const conflict = (code, message) => new ApiError(409, code, message)
