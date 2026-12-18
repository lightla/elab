# Account-backed Project Persistence

## Status and rollout gate

The Prisma schema and API are implemented, but local-to-account sync remains **disabled**. Do not enable it until the migration is applied to a disposable PostgreSQL database and the database-backed restart/ownership/concurrency suite passes.

## Durable identity

- `Account` stores normalized unique usernames, role/active state, per-account salt and scrypt password hash.
- `AuthSession` stores only SHA-256 token hashes, expiry and revocation timestamps. The raw cookie token is never stored.
- Login creates an 8-hour session; logout revokes it; role/active changes revoke every active session for the account.
- The former constructor-seeded `owner/owner` demo credential is removed.
- Create a development owner explicitly with `DATABASE_URL`, `BOOTSTRAP_OWNER_USERNAME` and a 12–128 character `BOOTSTRAP_OWNER_PASSWORD`, then run `pnpm --filter api db:seed:owner`. The seed refuses production and will not reset an existing username.

## Project API

All routes require an authenticated `lab_session` cookie. Owner identity is derived only from the authenticated request; client-supplied owner IDs are rejected.

- `GET /learning/projects?page=1&limit=20`: own projects only, max page size 50.
- `POST /learning/projects`: create from a validated Blueprint v1/v2.
- `GET /learning/projects/:id`: own project only; foreign IDs return 404.
- `PUT /learning/projects/:id`: body requires `revision` and `blueprint`; update is atomic compare-and-increment, stale revision returns 409.
- `DELETE /learning/projects/:id?revision=N`: owner-only soft delete with revision check.
- `GET /learning/projects/:id/session`: returns session or revision 0 when not created.
- `PUT /learning/projects/:id/session`: revision 0 creates; positive revision compare-and-increments.

## Validation and quotas

- Blueprint JSON is capped at 256 KiB; schema version must be 1 or 2; project slug and key Blueprint structures are checked server-side.
- Session JSON is capped at 1 MiB, depth 20, 20,000 nodes and 10,000 characters per string. Express JSON parser accepts up to 1,100 KiB to allow the contract's largest payload plus envelope.
- Per-account project quota is 50; create runs in a serializable transaction. Invalid UUID path parameters are rejected as 404 before Prisma queries.
- Pagination max is 50. Soft-deleted projects are excluded.
- Composite project/session ownership foreign key prevents associating a session with a project belonging to another account.

## Migration

- `pnpm --filter api db:migrate:deploy` applies committed SQL migration.
- `pnpm --filter api db:generate` regenerates Prisma Client.
- `pnpm --filter api test:db` builds the API and runs PostgreSQL integration tests; provide `DATABASE_URL` for a disposable test database.
- `pnpm api:generate` refreshes OpenAPI JSON and frontend TypeScript declarations.
- Existing in-memory accounts/sessions are intentionally not imported: their IDs and passwords were ephemeral and cannot be safely mapped. Users must bootstrap new durable accounts.

## Remaining security/verification work

- Database migration and restart/ownership/revision integration tests have been exercised against the local disposable PostgreSQL used by the acceptance run; repeat them against the deployment's own disposable/staging database before rollout.
- Replace in-process login attempt throttling with shared distributed rate limiting before horizontal scaling.
- Add operational cleanup/retention for expired sessions and soft-deleted projects.
- Client local-to-account sync is opt-in and described in `apps/web/docs/project-studio.md`; it uses API ownership and revision checks, but needs multi-device staging soak tests and backup/restore drills before broad rollout.
