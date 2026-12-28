const crypto = require('crypto');

const requestLogger = (req, res, next) => {
  const requestId =
    req.headers['x-request-id'] ||
    (typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : crypto.randomBytes(8).toString('hex'));

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startedAt = Date.now();
  res.on('finish', () => {
    if (req.path === '/healthz') return;
    const entry = {
      level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
      requestId,
      method: req.method,
      path: req.originalUrl || req.url,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    };
    console.log(JSON.stringify(entry));
  });

  next();
};

module.exports = { requestLogger };
