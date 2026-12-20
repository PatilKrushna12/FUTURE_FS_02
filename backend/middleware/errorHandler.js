export function notFoundHandler(req, res, next) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  return next();
}

export function errorHandler(err, req, res, _next) {
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ error: messages.join(' ') || 'Validation failed.' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with this unique value already exists.' });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid record identifier.' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }

  console.error('[Server Error]', err?.message || err);
  return res.status(err?.statusCode || 500).json({
    error: err?.publicMessage || 'Something went wrong on the server. Please try again.',
  });
}
