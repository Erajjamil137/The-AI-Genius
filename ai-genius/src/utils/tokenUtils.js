'use strict';

const jwt = require('jsonwebtoken');

/**
 * Signs a short-lived access token (default 15 m).
 * @param {Object} payload  - { id, email, role }
 * @returns {string} signed JWT
 */
function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
}

/**
 * Signs a long-lived refresh token (default 7 d).
 * @param {Object} payload  - { id, email, role }
 * @returns {string} signed JWT
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
}

/**
 * Verifies an access token.
 * @param {string} token
 * @returns {Object} decoded payload
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

/**
 * Verifies a refresh token.
 * @param {string} token
 * @returns {Object} decoded payload
 * @throws {JsonWebTokenError|TokenExpiredError}
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
