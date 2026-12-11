export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const message =
    status >= 500
      ? 'An unexpected server error occurred. Please try again.'
      : err.message || 'Request error';

  if (status >= 500) {
    console.error('[MediConnect Error]', err);
  }

  res.status(status).json({ error: message });
}
