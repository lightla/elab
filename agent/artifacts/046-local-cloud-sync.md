# 046 — Local-to-cloud Project Sync

## Outcome

Task 7 adds opt-in, local-first synchronization between the browser Project Studio workspace and the authenticated account-backed API delivered in Task 6. Sync is initiated by the learner; local Blueprint/session data is never cleared by login, logout, API errors or account changes.

## Implementation

- `apps/web/src/lib/project-cloud-sync.ts` implements sync metadata keyed by authenticated account ID. Each local project maps to its remote project UUID and tracks project/session revisions plus the local timestamps last acknowledged by the server.
- Sync first checks `/auth/me`, then paginates the authenticated account's projects. It uploads local-only projects, pushes changed Blueprints/sessions using revision compare-and-increment, pulls remote-only projects and remote changes, and recovers a lost local checkpoint by matching slug plus exact Blueprint content.
- Project/session updates use the API revision contract from Task 6. A 409 race is re-read from the server and recorded as a conflict instead of silently overwriting either side.
- When both local and remote copies changed, the UI presents an explicit choice: keep this device's snapshot (the next sync pushes against the current remote revision) or use the cloud snapshot. No field-level auto-merge is attempted.
- Offline state disables sync and leaves all local data untouched. Failed attempts store an account-scoped retry count, last error and exponential backoff (2s up to 60s); retry is user initiated after the cooldown.
- Backup export creates a versioned JSON containing all local Blueprints, workspace active selection and per-project learning sessions. Import validates Blueprint/session shapes, remaps local IDs as needed, merges by slug and deliberately does not overwrite a pre-existing local project/session with the same slug.
- `ProjectCloudSyncPanel` is available in Project Studio. It explains opt-in behavior, online/offline state, retry state and conflicts. It links to Build/login but never stores the HttpOnly auth token in localStorage.
- `upsertSyncedProject` adds/replaces a remote Blueprint without changing the legacy workspace/session schemas. Existing Blueprint v1/v2 and session v2 parsers remain in use.

## Data safety decisions

- The browser workspace/session remains local-first and is not deleted on logout or failed sync.
- Sync metadata is isolated by account ID; a different account receives a separate remote-ID/revision map.
- The API remains the authority for ownership; the client sends no owner ID and cannot bypass server authorization.
- Project deletion in local Studio is intentionally local-only. It does not delete the cloud copy, so a project may reappear when another device syncs. A separate cloud-delete flow is deferred to avoid accidental destructive sync.
- If browser sync metadata is lost, a future sync can recover identical Blueprint mappings by slug/content. If local and remote copies differ, the user is shown a conflict rather than choosing silently.

## Verification performed

- Web TypeScript `tsc --noEmit`: PASS.
- Targeted ESLint for cloud sync, workspace/session stores, Studio panel and Playwright spec: PASS.
- Next.js production build (`next build --webpack`): PASS.
- Playwright Project Studio E2E: 16/16 PASS across desktop Chromium and mobile Chromium, including backup export → delete local copy → restore backup, offline sync disabled state, mocked authenticated upload of a project and session, and concurrent local/cloud Blueprint edit conflict with explicit local-wins resolution.
- API regression suite rerun: 65 PASS, 3 PostgreSQL integration tests skipped by default; Task 6 had separately run the DB integration suite against local PostgreSQL.
- API TypeScript and oxlint: PASS with one pre-existing warning at `src/sample/settings/settings.controller.ts:14`.
- The E2E sync endpoints are mocked at the browser boundary; they verify client orchestration and UX, not a live multi-device deployment. Task 6 separately verified the PostgreSQL-backed API, ownership, revision and restart behavior.
- `git diff --check`: PASS.

## Remaining limitations / rollout notes

- Sync is manual/opt-in, not background or automatic on login; retry is manual after exponential backoff. No persistent network request queue or service worker is used.
- Conflict resolution is whole-Blueprint or whole-session local-vs-cloud choice; no field-level merge UI. A local choice pushes on the next sync.
- Local delete does not propagate to cloud; cloud delete/undelete and tombstone reconciliation are not implemented.
- Backup JSON is plaintext and can contain project descriptions and learning evidence; users must store it securely. Backup encryption is not implemented.
- There is no retention policy, backup/restore drill, multi-device soak test or deployment-specific staging verification yet.
- Local storage remains browser/device scoped; users must export a backup or sync successfully before clearing browser data or changing device.
- Sync mappings and retry metadata are stored in localStorage. If storage is cleared, the content recovery behavior above applies, but the client cannot guarantee recovery of stale sessions without resolving a revision conflict.
