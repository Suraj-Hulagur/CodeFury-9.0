export function notFound(req, res) {
  res.status(404).json({ error: 'not-found', path: req.originalUrl })
}

/*
 * Every error leaves as JSON with a stable shape, because the client's
 * ApiError reads `error` off the body. An HTML error page from Express would
 * blow up the client's response.json() and surface as a confusing parse error
 * instead of the actual problem.
 */
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  console.error(`[api] ${req.method} ${req.originalUrl}`, error)

  res.status(error.status ?? 500).json({
    error: error.code ?? 'internal-error',
    // Never leak a stack trace or an upstream provider message to the client.
    message: error.expose ? error.message : undefined,
  })
}
