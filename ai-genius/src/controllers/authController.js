'use strict';

const bcrypt = require('bcryptjs');
const { users } = require('../config/db');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/tokenUtils');

// ── Helpers ───────────────────────────────────────────────────────────────────

const COOKIE_NAME = 'refreshToken';

/**
 * Set the refresh-token httpOnly cookie.
 */
function setRefreshCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });
}

/**
 * Build a safe user payload (no password, no refresh token).
 */
function safePayload(user) {
  return { id: user.id, email: user.email, role: user.role };
}

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const err = new Error('Email and password are required');
      err.statusCode = 400;
      return next(err);
    }

    // Find user
    const user = users.find((u) => u.email === email);
    if (!user) {
      const err = new Error('Invalid credentials');
      err.statusCode = 401;
      return next(err);
    }

    // Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      const err = new Error('Invalid credentials');
      err.statusCode = 401;
      return next(err);
    }

    const payload = safePayload(user);

    // Sign tokens
    const accessToken  = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Whitelist refresh token in DB
    user.refreshToken = refreshToken;

    // Set refresh token in httpOnly cookie
    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
      status: 'success',
      accessToken,
      user: payload,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/refresh
 */
function refresh(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) {
      const err = new Error('No refresh token provided');
      err.statusCode = 401;
      return next(err);
    }

    // Verify signature + expiry
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      const err = new Error('Invalid or expired refresh token');
      err.statusCode = 401;
      return next(err);
    }

    // Whitelist check
    const user = users.find((u) => u.id === decoded.id);
    if (!user || user.refreshToken !== token) {
      const err = new Error('Refresh token has been revoked');
      err.statusCode = 401;
      return next(err);
    }

    const payload     = safePayload(user);
    const accessToken = signAccessToken(payload);

    return res.status(200).json({
      status: 'success',
      accessToken,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/logout
 */
function logout(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];

    if (token) {
      // Remove from whitelist
      const user = users.find((u) => u.refreshToken === token);
      if (user) user.refreshToken = null;
    }

    // Clear cookie
    res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'strict' });

    return res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, refresh, logout };
