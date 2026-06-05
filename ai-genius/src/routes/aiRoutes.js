'use strict';

const express    = require('express');
const protect    = require('../middleware/protect');
const restrictTo = require('../middleware/restrictTo');
const { freeModel, premiumModel, purgeCache } = require('../controllers/aiController');

const router = express.Router();

// All routes require a valid access token (protect runs first on every route)
router.use(protect);

// GET  /api/ai/free-model    → any authenticated role
router.get('/free-model', freeModel);

// POST /api/ai/premium-model → Premium_User or Admin only
router.post('/premium-model', restrictTo('Premium_User', 'Admin'), premiumModel);

// DELETE /api/ai/purge-cache → Admin only
router.delete('/purge-cache', restrictTo('Admin'), purgeCache);

module.exports = router;
