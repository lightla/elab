# Account-backed Persistence — Implementation and Verification

Date: 2026-12-17  
Status: Implemented in repository; local sync remains disabled pending later sync task.

## Delivered

### Durable identity
- Added PostgreSQL Prisma models `Account` and `AuthSession`; account UUIDs are stable across process/service recreation.
- Passwords are stored as scrypt hashes with per-account random salt. Public account responses omit password salt/hash.
- Login creates a random 256-bit cookie token but persists only its SHA-256 hash, expiry and revocation metadata.
- Logout revokes the stored session. Role/active-state changes revoke all existing sessions. Expired sessions are rejected and expired rows are cleaned on login.
- Removed implicit constructor-seeded `owner/owner`. Development bootstrap is explicit via `apps/api/scripts/seed-owner.mjs`, requires env credentials (12+ char password), refuses production and refuses to reset an existing username.

### Project persistence contracts
- Added `LearningProject` and `LearningProjectSession`, account ownership FKs and composite `(projectId, ownerAccountId)` FK so a session cannot point to another account's project.
- Added authenticated routes: `GET/POST /learning/projects`, `GET/PUT/DELETE /learning/projects/:id`, `GET/PUT /learning/projects/:id/session`.
- Ownership is derived only from authenticated `request.user.id`. Foreign IDs return 404. Client owner injection is rejected.
- Blueprint v1/v2 payloads are validated server-side, max 256 KiB, with a strict top-level schema allowlist. Session JSON max 1 MiB, max depth 20, 20,000 nodes and 10,000 characters per string. Express JSON parser is configured to 1,100 KiB so the API contract limit is reachable (the default 100 KiB parser limit would otherwise reject valid session payloads).
- Per-account project quota 50; pagination limit 50 and page bounded to 10,000.
- Project/session updates require expected revision and use atomic compare-and-increment; stale writes return 409. Project delete is soft delete.
- Project create uses serializable transaction; duplicate slug and concurrent quota conflicts return 409.

### Migration and commands
- Added `apps/api/prisma/migrations/20261217000100_account_project_persistence/migration.sql`.
- Prisma schema validated and client generated.
- Applied migration to local PostgreSQL and verified `prisma migrate status` reports schema up to date.
- Added API scripts: `db:migrate:deploy`, `db:seed:owner`, `test:db`.
- API runbook: `apps/api/docs/project-persistence.md`.

## Verification actually run

- Prisma schema `validate`: PASS.
- Prisma client `generate`: PASS.
- PostgreSQL migration deploy: PASS; migration status up to date.
- API Vitest suite: 65 unit/HTTP tests pass; the 3 PostgreSQL integration tests are skipped by default unless `RUN_DB_INTEGRATION=1` (68/68 pass when enabled).
- Database integration suite with `RUN_DB_INTEGRATION=1`: 3/3 PASS. It starts the compiled Nest API as a child process, authenticates with a durable cookie, terminates/restarts the API process and confirms the same session still works, then revokes it and confirms 401. It also covers project owner isolation, authenticated HTTP ownership, owner-ID injection rejection, concurrent revision update (one success/one 409), and persisted session payload.
- API TypeScript `tsc --noEmit`: PASS.
- Nest production build: PASS.
- OpenAPI export and `openapi-typescript` regeneration: PASS; new project/session paths are present in `docs/openapi.json` and `apps/web/src/lib/generated/api.d.ts`.
- Web TypeScript, targeted ESLint and Next production build: PASS.
- API oxlint: 0 errors, 1 pre-existing warning at `src/sample/settings/settings.controller.ts:14` (`no-misused-spread`).

## Compatibility and rollout safety

- Existing browser-local Project Studio/session format is unchanged. This task adds backend contracts only; no automatic local import or sync has been enabled.
- Transient in-memory account IDs are not imported because they were not durable and cannot be safely mapped. Bootstrap new accounts explicitly.
- Generated project source is not executed by the API.
- Sync stays off until explicit opt-in, import/export backup, retry/offline UX and conflict resolution are implemented and tested.

## Remaining limitations / follow-up

- The process-restart test uses the locally compiled API and local PostgreSQL container; production deployment orchestration, rolling deploy and multi-instance load balancing are not covered.
- Login attempt throttling remains process-local; use a shared rate limiter before horizontal scaling.
- Add expiry/soft-delete retention jobs and operational backup/restore drills.
- Add project API OpenAPI schemas/typed web client in the later sync integration task.
- No local-to-account sync is enabled by this task.
