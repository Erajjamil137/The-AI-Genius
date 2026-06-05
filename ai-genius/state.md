# AI-Genius · state.md
> Maintained by Antigravity. Update after every phase or significant action.

---

## Current Status
**Active Phase:** ✅ ALL PHASES COMPLETE
**Last Updated:** 2026-06-04T08:39:00+05:00
**Overall Progress:** 10 / 10 phases complete

---

## Completed Tasks

- ✅ Phase 1 — Project Bootstrap
  - `npm init -y` → `package.json` created
  - Installed: `express jsonwebtoken bcryptjs dotenv cookie-parser` (prod)
  - Installed: `nodemon` (dev)
  - Created `.env` (secrets) and `.env.example` (template)
  - Created `server.js` (entry point) and `src/app.js` (Express wiring)
  - Added `start` + `dev` npm scripts

- ✅ Phase 2 — Mock Database + User Seeding
  - `src/config/db.js` — in-memory `users` array
  - 3 users seeded: Admin, Premium_User, Free_User
  - Passwords hashed at startup with `bcrypt.hashSync(pw, 12)` — no plaintext stored
  - `refreshToken` field initialised to `null`

- ✅ Phase 3 — Token Utilities
  - `src/utils/tokenUtils.js`
  - `signAccessToken(payload)` → 15 m JWT (reads `JWT_SECRET`, `JWT_EXPIRES_IN`)
  - `signRefreshToken(payload)` → 7 d JWT (reads `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`)
  - `verifyAccessToken(token)` and `verifyRefreshToken(token)` helpers

- ✅ Phase 4 — Auth Endpoints
  - `src/controllers/authController.js`
  - `POST /api/auth/login` → bcrypt compare, dual token sign, httpOnly `sameSite=strict` cookie, whitelist in DB
  - `POST /api/auth/refresh` → cookie read, signature verify, whitelist check, new access token
  - `POST /api/auth/logout` → cookie cleared, whitelist nulled
  - `src/routes/authRoutes.js` wired up

- ✅ Phase 5 — `protect` Middleware
  - `src/middleware/protect.js`
  - Reads `Authorization: Bearer <token>`, verifies with `JWT_SECRET`
  - Attaches decoded payload to `req.user`
  - Expired → 401 "Access token expired"; invalid → 401 "Invalid access token"

- ✅ Phase 6 — `restrictTo` RBAC Middleware
  - `src/middleware/restrictTo.js`
  - Factory `restrictTo(...roles)` → returns middleware
  - Role mismatch → 403 with list of required roles
  - Missing `req.user` (protect skipped) → 401

- ✅ Phase 7 — AI Routes
  - `src/controllers/aiController.js` + `src/routes/aiRoutes.js`
  - `GET  /api/ai/free-model`    → `protect` (all roles)
  - `POST /api/ai/premium-model` → `protect + restrictTo('Premium_User','Admin')`
  - `DELETE /api/ai/purge-cache` → `protect + restrictTo('Admin')`

- ✅ Phase 8 — Centralized Error Handling
  - Global error handler in `src/app.js` (4-arg middleware)
  - 404 catch for unknown routes
  - `err.statusCode` / `err.status` respected; defaults to 500/error

- ✅ Phase 9 — Postman Collection
  - `AI-Genius.postman_collection.json` (Postman v2.1)
  - Collection variables: `baseUrl`, `accessToken`
  - Requests: Login (3 users + wrong-password), Refresh, Logout, post-logout Refresh (401), all 3 AI routes, no-token + tampered-token cases
  - Test scripts auto-save `accessToken` on login/refresh

- ✅ Phase 10 — state.md maintenance (Antigravity)
  - This file updated after each phase throughout the session

---

## In-Progress
- Nothing. All phases complete. 🎉

---

## Blockers / Notes
- `&&` not supported as PowerShell statement separator — ran install commands separately (not a code issue).
- Smoke test (`node -e "..."`) confirmed server boots cleanly on port 3001.
- `secure: true` on the refresh cookie is conditioned on `NODE_ENV === 'production'` so dev works over HTTP.

---

## File Tree
```
ai-genius/
├── .env                                   ← secrets (gitignored)
├── .env.example                           ← key template
├── .gitignore
├── AI-Genius.postman_collection.json      ← Postman v2.1
├── package.json                           ← main: server.js, scripts: start/dev
├── plan.md
├── server.js                              ← entry point
├── state.md
└── src/
    ├── app.js                             ← Express setup, routes, error handler
    ├── config/
    │   └── db.js                          ← in-memory users array (bcrypt seeded)
    ├── controllers/
    │   ├── authController.js              ← login, refresh, logout
    │   └── aiController.js               ← freeModel, premiumModel, purgeCache
    ├── middleware/
    │   ├── protect.js                     ← JWT verify → req.user
    │   └── restrictTo.js                  ← RBAC factory
    ├── routes/
    │   ├── authRoutes.js
    │   └── aiRoutes.js
    └── utils/
        └── tokenUtils.js                  ← sign/verify helpers
```

---

## Pending Phases
- None ✅

---

## Seeded Test Users (for reference)
| email | password (plaintext — for testing only) | role |
|---|---|---|
| admin@aigenius.com | Admin@123 | Admin |
| premium@aigenius.com | Premium@123 | Premium_User |
| free@aigenius.com | Free@123 | Free_User |

> Antigravity: never hardcode these in source. Seed via a startup script using bcrypt.

---

## Token Config
| Token | Secret Env Var | Expiry Env Var | Default |
|---|---|---|---|
| Access | JWT_SECRET | JWT_EXPIRES_IN | 15m |
| Refresh | JWT_REFRESH_SECRET | JWT_REFRESH_EXPIRES_IN | 7d |

---

## API Surface (final)
| Method | Route | Auth | Roles |
|---|---|---|---|
| POST | /api/auth/login | none | — |
| POST | /api/auth/refresh | cookie | — |
| POST | /api/auth/logout | Bearer | any |
| GET | /api/ai/free-model | Bearer | all |
| POST | /api/ai/premium-model | Bearer | Premium_User, Admin |
| DELETE | /api/ai/purge-cache | Bearer | Admin |

---

## Antigravity Instructions
After completing each phase:
1. Move that phase from "Pending" to "Completed Tasks" with a ✅
2. Update "Active Phase" and "Last Updated"
3. Update the file tree with any new files created
4. Log any blockers or decisions made under "Blockers / Notes"
5. Set "In-Progress" to the next phase
