'use strict';

const express = require('express');
const { login, refresh, logout } = require('../controllers/authController');
const protect = require('../middleware/protect');

const router = express.Router();

router.post('/login',   login);
router.post('/refresh', refresh);
router.post('/logout',  protect, logout); // protect: caller must supply Bearer token

module.exports = router;
