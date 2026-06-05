'use strict';

const { verifyAccessToken } = require('../utils/tokenUtils');

/**
 * protect — JWT authentication middleware.
 *
 * Reads the Authorization: Bearer <token> header, verifies the access token,
 * and attaches the decoded payload to req.user.
 *
 * On failure responds with 401 (never 403 — wrong role is handled separately).
 */
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'fail',
      message: 'No token provided. Please log in.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { id, email, role, iat, exp }
    return next();
  } catch (err) {
    // TokenExpiredError or JsonWebTokenError → always 401
    const message =
      err.name === 'TokenExpiredError'
        ? 'Access token expired. Please refresh.'
        : 'Invalid access token. Please log in.';

    return res.status(401).json({ status: 'fail', message });
  }
}

module.exports = protect;
