'use strict';

const bcrypt = require('bcryptjs');

/**
 * In-memory user store.
 * Passwords are bcrypt-hashed at process startup (saltRounds = 12).
 * refreshToken is null until the user logs in; cleared on logout.
 */

const SALT_ROUNDS = 12;

const rawUsers = [
  {
    id: 1,
    email: 'admin@aigenius.com',
    password: 'Admin@123',
    role: 'Admin',
  },
  {
    id: 2,
    email: 'premium@aigenius.com',
    password: 'Premium@123',
    role: 'Premium_User',
  },
  {
    id: 3,
    email: 'free@aigenius.com',
    password: 'Free@123',
    role: 'Free_User',
  },
];

// Hash passwords synchronously at startup so the DB is ready before any
// request arrives. bcryptjs.hashSync is safe here because it runs once.
const users = rawUsers.map((u) => ({
  ...u,
  password: bcrypt.hashSync(u.password, SALT_ROUNDS),
  refreshToken: null, // whitelist slot — set on login, cleared on logout
}));

module.exports = { users };
