'use strict';

/**
 * restrictTo — RBAC middleware factory.
 *
 * Usage:  router.delete('/purge-cache', protect, restrictTo('Admin'), handler)
 *
 * @param {...string} roles  - One or more role strings allowed to access the route.
 * @returns {Function}       - Express middleware
 */
function restrictTo(...roles) {
  return function (req, res, next) {
    // req.user is set by protect; if restrictTo is called without protect
    // something is mis-wired — treat as 401 not 403.
    if (!req.user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated. Please log in.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'fail',
        message: `Access denied. This action requires one of the following roles: ${roles.join(', ')}.`,
      });
    }

    return next();
  };
}

module.exports = restrictTo;
