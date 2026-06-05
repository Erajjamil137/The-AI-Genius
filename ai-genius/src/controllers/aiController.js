'use strict';

/**
 * GET /api/ai/free-model
 * Available to all authenticated users (any role).
 */
function freeModel(req, res) {
  return res.status(200).json({
    status: 'success',
    message: 'Free model response',
    model: 'ai-genius-free-v1',
    requestedBy: req.user.email,
    role: req.user.role,
  });
}

/**
 * POST /api/ai/premium-model
 * Available to Premium_User and Admin only.
 */
function premiumModel(req, res) {
  return res.status(200).json({
    status: 'success',
    message: 'Premium model response',
    model: 'ai-genius-premium-v1',
    requestedBy: req.user.email,
    role: req.user.role,
  });
}

/**
 * DELETE /api/ai/purge-cache
 * Available to Admin only.
 */
function purgeCache(req, res) {
  return res.status(200).json({
    status: 'success',
    message: 'Cache purged successfully',
    purgedBy: req.user.email,
    role: req.user.role,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { freeModel, premiumModel, purgeCache };
