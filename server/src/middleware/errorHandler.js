import { ERROR_CODE } from '@/domain/constants.js'
import { ApiError, SERVER_ERROR_CODE } from '../http/errors.js'

/** MongoDB cannot search for a NUL character; only a hand-made address contains one. */
export function rejectNul(req, _res, next) {
  const bad = req.originalUrl.includes('%00')
  next(
    bad
      ? new ApiError(400, ERROR_CODE.VALIDATION_ERROR, 'The request contains an invalid character.')
      : undefined,
  )
}

/** Any request that matched no route. */
export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, ERROR_CODE.NOT_FOUND, `No route for ${req.method} ${req.path}.`))
}

const envelope = (code, message, fields) => ({
  error: fields ? { code, message, fields } : { code, message },
})

/**
 * Last middleware: every error leaves the server in the §12 envelope.
 * Express 5 sends errors thrown in async handlers here too.
 */
// Express recognises an error handler by its 4 arguments, so _next must stay.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json(envelope(err.code, err.message, err.fields))
  }
  // Errors raised by express.json() while reading the body.
  if (err.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json(envelope(ERROR_CODE.VALIDATION_ERROR, 'The request body is not valid JSON.'))
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json(envelope(ERROR_CODE.VALIDATION_ERROR, 'The request is too large.'))
  }

  // Any other unreadable request (bad charset, wrong encoding) is the client's fault: 4xx, no log.
  if (err.status >= 400 && err.status < 500) {
    return res
      .status(err.status)
      .json(envelope(ERROR_CODE.VALIDATION_ERROR, 'The request could not be read.'))
  }

  // Unexpected: log it here, but never send internals (stack, queries) to the client.
  console.error(err)
  return res
    .status(500)
    .json(
      envelope(
        SERVER_ERROR_CODE.SERVER_ERROR,
        'Something went wrong on the server. Please try again.',
      ),
    )
}
