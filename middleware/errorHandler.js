function notFound(req, res, _next) {
  res.status(404).json({ message: `Not Found - ${req.originalUrl}` });
}

function errorHandler(err, req, res, _next) {
  if (err.name === 'CastError') {
    return res.status(404).json({ message: 'Resource not found' });
  }

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  return res.status(statusCode).json({ message: err.message || 'Server error' });
}

module.exports = { notFound, errorHandler };
