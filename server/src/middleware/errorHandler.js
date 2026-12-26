export function errorHandler(err, _req, res, _next) {
  console.error('[Server Error]', err);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'A record with this unique value already exists.' });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.message || 'File upload failed.' });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error.',
  });
}
