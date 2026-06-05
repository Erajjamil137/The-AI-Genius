'use strict';

require('dotenv').config();
const path       = require('path');
const express    = require('express');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const aiRoutes   = require('./routes/aiRoutes');

const app = express();

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Cookie parser ─────────────────────────────────────────────────────────────
app.use(cookieParser());

// ── Static — browser test dashboard ─────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/ai',   aiRoutes);

// ── 404 catch ─────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: `Route ${req.originalUrl} not found` });
});

// ── Global error handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status     = err.status     || 'error';

  res.status(statusCode).json({
    status,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
