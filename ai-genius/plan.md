# AI-Genius — JWT Auth Assignment · plan.md

## Goal
Build a secure, stateless authentication and authorization subsystem for a SaaS platform
called AI-Genius using Node.js/Express, JWT (Access + Refresh tokens), bcrypt, and RBAC.

---

## Project Structure
```
ai-genius/
├── src/
│   ├── config/
│   │   └── db.js               # Mock DB (in-memory array of users)
│   ├── controllers/
│   │   ├── authController.js   # login, refresh, logout
│   │   └── aiController.js     # free-model, premium-model, purge-cache
│   ├── middleware/
│   │   ├── protect.js          # JWT verify → req.user
│   │   └── restrictTo.js       # RBAC factory
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── aiRoutes.js
│   ├── utils/
│   │   └── tokenUtils.js       # sign / verify helpers
│   └── app.js                  # Express app setup
├── .env                        # secrets (gitignored)
├── .env.example                # keys without values
├── package.json
└── server.js                   # entry point
```

---

## Phase Plan

### Phase 1 — Project Bootstrap
- [ ] `npm init -y`
- [ ] Install deps: `express jsonwebtoken bcryptjs dotenv cookie-parser`
- [ ] Install devDeps: `nodemon`
- [ ] Create `.env` + `.env.example`
- [ ] Wire up `server.js` and `app.js`

### Phase 2 — Mock Database + User Seeding
- [ ] `src/config/db.js` — export an in-memory `users` array
- [ ] Pre-seed 3 users (Admin, Premium_User, Free_User) with bcrypt-hashed passwords at startup
- [ ] Fields: `id`, `email`, `password` (hashed), `role`, `refreshToken` (nullable)

### Phase 3 — Token Utilities
- [ ] `tokenUtils.js` — `signAccessToken(payload)` → 15 min JWT
- [ ] `tokenUtils.js` — `signRefreshToken(payload)` → 7 day JWT
- [ ] Both read secrets from `process.env`

### Phase 4 — Auth Endpoints
- [ ] `POST /api/auth/login`
  - Validate email/password with bcrypt
  - Sign both tokens
  - Send access token in JSON body
  - Set refresh token in `httpOnly, secure, sameSite=strict` cookie
  - Store refresh token in user record (whitelist)
- [ ] `POST /api/auth/refresh`
  - Read cookie → verify refresh token
  - Check against whitelist in DB
  - Issue new access token → return in JSON
- [ ] `POST /api/auth/logout`
  - Clear cookie + remove refresh token from DB

### Phase 5 — Auth Middleware (`protect`)
- [ ] Read `Authorization: Bearer <token>` header
- [ ] `jwt.verify()` with `JWT_SECRET`
- [ ] On success → attach decoded payload to `req.user`
- [ ] On failure → 401 with clean JSON

### Phase 6 — RBAC Middleware (`restrictTo`)
- [ ] Factory function: `restrictTo(...roles)` returns middleware
- [ ] Checks `req.user.role` against allowed roles
- [ ] On failure → 403 with clean JSON

### Phase 7 — AI Routes
- [ ] `GET  /api/ai/free-model`    → protect (all roles)
- [ ] `POST /api/ai/premium-model` → protect + restrictTo('Premium_User', 'Admin')
- [ ] `DELETE /api/ai/purge-cache` → protect + restrictTo('Admin')

### Phase 8 — Centralized Error Handling
- [ ] Global error handler middleware in `app.js`
- [ ] Distinguish 401 (expired/invalid token) vs 403 (wrong role)

### Phase 9 — Postman Collection
- [ ] Environment with `baseUrl`, `accessToken` variable
- [ ] Requests: Login → copy token → hit each AI route → wait/expire → refresh → retry
- [ ] Export as `AI-Genius.postman_collection.json`

### Phase 10 — state.md maintenance (Antigravity)
- [ ] After every phase, update `state.md` with completed tasks, current blockers, next step

---

## Environment Variables (`.env.example`)
```
PORT=3000
JWT_SECRET=your_access_token_secret_here
JWT_REFRESH_SECRET=your_refresh_token_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
```

---

## Key Security Rules (non-negotiable)
1. Passwords stored ONLY as bcrypt hash (saltRounds=12)
2. Refresh token ONLY in httpOnly cookie — never in JS-accessible storage
3. Access token ONLY in memory / Authorization header — never in a cookie
4. Refresh token whitelisted in DB — revoked on logout
5. All secrets in `.env`, never hardcoded
6. Expired token → 401, wrong role → 403, never swap these

---

## Test Matrix
| Scenario | Expected |
|---|---|
| Login with valid creds | 200 + accessToken + cookie set |
| Login with wrong password | 401 |
| GET /free-model with valid token | 200 |
| POST /premium-model as Free_User | 403 |
| DELETE /purge-cache as Premium_User | 403 |
| DELETE /purge-cache as Admin | 200 |
| Any route with expired access token | 401 |
| POST /refresh with valid cookie | 200 + new accessToken |
| POST /refresh with tampered cookie | 401 |
| POST /refresh after logout (revoked) | 401 |
