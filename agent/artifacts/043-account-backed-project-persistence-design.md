# Account-backed Project Persistence — Design Gate

Date: 2026-12-17  
Status: Implemented in Task 6; sync remains intentionally gated until local-to-account import/export, retry and conflict UX are complete.

## Why this is not safe to implement on the current auth model

`AuthService` currently owns `accounts` and `sessions` in process-local arrays/maps. The demo owner is seeded in the constructor with a random UUID at every startup. A user ID therefore does not survive a restart, and a session is also lost at restart. Project ownership keyed to that ID would become orphaned or ambiguous. This is not a suitable identity boundary for account-backed learning data.

## Required durable models

- `Account`: UUID primary key, normalized unique username, display name, role, active flag, password salt/hash, created/updated timestamps.
- `AuthSession`: UUID, account FK, SHA-256 token hash (never raw bearer token), expiry, revoked timestamp, created timestamp, optional device label. Index accountId + expiry.
- `LearningProject`: UUID, ownerAccountId FK, slug, name, Blueprint JSON, schemaVersion, revision integer, timestamps. Unique `(ownerAccountId, slug)` and index `(ownerAccountId, updatedAt)`.
- `LearningProjectSession`: UUID, ownerAccountId FK, projectId FK, session JSON, revision integer, timestamps. Unique `(ownerAccountId, projectId)` and index ownerAccountId.

Use restrictive JSON payload limits and Zod validation at API boundaries; do not accept arbitrary object shapes merely because Prisma JSON accepts them.

## API contract proposal

- `GET /learning/projects`: list only the authenticated account's projects, bounded pagination.
- `POST /learning/projects`: create project after Blueprint v1/v2 parser validation and ownership assignment from `request.user.id` only.
- `GET /learning/projects/:id`: return only if both project ID and ownerAccountId match; return 404 for absent or foreign-owned IDs.
- `PUT /learning/projects/:id`: require expected `revision` (If-Match or request field); atomic update `where: { id, ownerAccountId, revision }`, increment revision; 409 on conflict.
- `GET/PUT /learning/projects/:id/session`: same ownership condition; enforce project-owner equality; cap session size and list lengths.
- `DELETE /learning/projects/:id`: owner-only soft-delete/retention policy; cascade or archive session under explicit policy.

Never accept `ownerAccountId` from client JSON. Derive it exclusively from authenticated server request context.

## Auth/session migration sequence

1. Add Account and AuthSession Prisma models and SQL migration; generate Prisma client.
2. Add repository interfaces; keep in-memory implementation for isolated unit tests only.
3. Implement Prisma-backed account/session repositories and explicit seed command. Demo credentials must be development-only and disabled in production.
4. Store only token hashes; rotate/revoke on logout, password/role/active change; persist expiry and cleanup expired sessions.
5. Add account migration/import strategy if any existing account data becomes durable; do not silently map transient in-memory IDs.
6. Only after restart-stability tests pass, add LearningProject and LearningProjectSession tables/API.
7. Enable local-to-account sync behind explicit opt-in after import/export backup, conflict UX and ownership tests pass.

## Security and reliability tests required before enabling sync

- Account and session survive API process restart; expired/revoked sessions fail.
- Two accounts cannot list/read/update/delete each other's project or session by guessing IDs.
- Client-supplied owner IDs are ignored/rejected.
- Concurrent updates with same revision produce one success and one 409, never silent last-write-wins.
- Blueprint v1 migration and v2 validation run server-side; malformed/oversized JSON rejected.
- Per-account project count, request payload and session evidence quotas enforced.
- Login rate limiting, CSRF/Origin policy, cookie flags and session revocation remain covered.
- Migration deploy and rollback tested against disposable PostgreSQL; no production DB is required for unit tests.

## Implementation decision

Do not create project ownership tables or enable sync until durable Account/AuthSession identity exists. Current local-first behavior and JSON backup remain the safe fallback. This gate avoids presenting a fragile in-memory identity as account security.
