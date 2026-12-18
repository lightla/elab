# Generated Starters, Blueprint Editing and Verification

Date: 2026-12-17  
Scope: New Moka development Goal — P0 generated starter hardening and first learning UX iteration.

## Clean-room generated starter matrix

Added `scripts/check-generated-starters.mjs` and `pnpm check:generated-starters`.

| Variant | Install | Web strict TypeScript | Next production build | Nest build | HTTP smoke |
|---|---|---|---|---|---|
| Frontend-only (`frontend-product`) | PASS | PASS | PASS | N/A | PASS — HTTP 200 and generated project title |
| Fullstack (`fullstack-crud`) | PASS | PASS | PASS | PASS | PASS — frontend HTTP 200; API GET, POST, list |

Execution uses Node 22.24.0 and pnpm 10.30.1. Each generated project is written to a fresh OS temp directory and removed after the test. ZIP archive integrity is checked before installation. Runtime smoke launches generated servers on test ports and tears down process groups.

## Defects discovered and fixed

- Frontend-only generated page inferred empty API rows as `any[]` under strict TypeScript. Added explicit API row typing.
- Fullstack generated page's API contract type initially omitted `request`, `response` and `statusCodes`; expanded the type.
- Generated API now accepts `PORT` environment override, retaining 3001 default, so isolated smoke tests do not depend on a fixed port.

## Generator hardening

- File paths limited to 240 characters; reject control/NUL characters, absolute paths, drive paths, backslashes, empty/dot/traversal segments.
- Detect path collisions case-insensitively to avoid Windows/macOS extraction collisions.
- Reject reserved TypeScript identifiers for generated entity/field names.
- Reject NUL bytes in generated file contents; preserve 40-file and 500 KB limits.
- Added deterministic manifest, hostile path, NUL/control character, case-collision and reserved identifier regression checks.

## Blueprint editor

Added `ProjectBlueprintEditor` in Studio. Learners can edit problem, core features, must-have/later scope, vertical slice and stack entries. Schema validation happens before apply/save; generated manifest, execution guide and ZIP are recalculated from the accepted Blueprint. Generator templates remain allowlisted; editing a stack label does not silently install or execute arbitrary technology.

## Milestone verification evidence

Session v2 can now store optional verification records per milestone: learner-passed/learner-failed, command, evidence text and recorded timestamp. UI explicitly states Moka does not run commands on the learner's machine. This is learner-reported evidence, not an automated check. Old session data remains compatible because the field is optional and normalized safely.

## Verification

- `pnpm check:learning`: PASS after schema/session changes.
- `pnpm --filter web exec tsc --noEmit`: PASS.
- `pnpm --filter web lint`: PASS.
- Playwright desktop Chromium + mobile emulation: 10/10 PASS, including Blueprint edit and persisted learner verification evidence after reload.
- `pnpm check:generated-starters`: PASS for both variants (full output from clean-room run).

## Backend persistence decision and blocker

Do not enable account sync yet. The current `AuthService` stores accounts and sessions in process memory and seeds a demo owner with a newly generated ID at startup. That identity is not durable across restarts, so using it as a database ownership key would create orphaned or re-owned project data. `apps/api/prisma/schema.prisma` currently has no Account/User model. Before project/session APIs can be safely shipped, Moka needs durable account identity and durable session/token revocation semantics, then project ownership, optimistic revision, quotas, migrations and cross-account authorization tests. This is a deliberate security blocker, not a claim that backend persistence is implemented.

## Remaining limitations

- Blueprint editor is intentionally partial; it does not edit every route, entity field, API contract or decision yet.
- Stack editing changes the documented Blueprint only; generated code remains determined by the supported goal/template profile.
- Verification evidence is self-reported; no browser-side command execution or remote sandbox has been enabled.
- Generated NestJS CRUD remains an educational in-memory API without DTO validation/database/auth production hardening.
- Backend project/session persistence and local-to-account sync remain unimplemented until durable account identity is addressed.

## Task 3 — Generator security and contract hardening

- Tightened generated-path portability: each segment is restricted to ASCII alphanumeric, dot, underscore and hyphen; absolute/drive/backslash/control/NUL, empty/dot/traversal segments, trailing dot/space, Windows device names (`CON`, `NUL`, `COM1`/`LPT1`, etc.) and case-insensitive duplicate paths are rejected.
- Kept hard limits at 40 files, 240 path characters and 500 KB total UTF-8 content; malformed/non-string file contents and NUL bytes are rejected. Blueprint generation always passes through the Zod v2 schema plus slug, entity/field identifier, API route and web route contracts.
- Expanded `scripts/check-project-generator.mjs` with deterministic manifest equality, generated-file contract assertions across all five supported goals, malformed Blueprint cases, a deterministic hostile-path mutation corpus, Windows portability cases, file-count/aggregate-size checks and ZIP integrity/listing verification.
- Added a source-level guard that the generator remains a pure in-memory transformation and does not import filesystem/process/child-process APIs or use `eval`/`new Function`. The only filesystem/process operations in the test harness use a fixed temporary directory and fixed `unzip` argument arrays; no generated content is executed as a shell command and no arbitrary target path is written.
- Verification: `pnpm check:learning` PASS, including generator, project session and project flow checks; `git diff --check` PASS. Existing clean-room frontend/fullstack install/build/runtime matrix remains covered by `pnpm check:generated-starters`.

## Task 4 — Blueprint editing UX

- Reworked the editor as an expandable, keyboard-operable section with visible focus states, labelled controls, `aria-expanded`/`aria-controls`, live validation and status announcements.
- Editable fields now cover problem, target-user groups, core requirements, constraints, must-have/later scope, vertical slice, domain entity names/descriptions, UI routes (`path | screen | purpose`) and stack. The full draft is validated continuously against Blueprint v2; invalid drafts cannot be applied.
- Added a review summary of changed groups, draft revert, pending/applying feedback, validation errors and save success/failure. A failed save retains the draft for recovery.
- Applying saves the validated Blueprint; Project Studio derives its architecture display, generated manifest/file paths, execution guide and ZIP from the saved Blueprint. Stack edits remain descriptive and cannot escape the generator allowlist.
- Added desktop + mobile Playwright coverage for keyboard activation, live invalid-route feedback, disabled apply on invalid draft, review counts and updated route/domain/file preview after save.
- Verification results are recorded below after the full gate run.

Task 4 verification: `pnpm check:learning` PASS; `pnpm --filter web exec tsc --noEmit` PASS; `pnpm -r --if-present lint` PASS with one pre-existing non-blocking `typescript(no-misused-spread)` warning in `apps/api/src/sample/settings/settings.controller.ts:14`; `pnpm build` PASS (NestJS + Next.js production build); `CHROME_BIN=/usr/bin/google-chrome pnpm test:e2e` PASS (12/12 desktop Chromium + mobile Chromium); `git diff --check` PASS. The editor's apply operation is local/synchronous apart from a one-tick pending state; there is no remote network save in this MVP. Empty saved-project state is shown in the Studio project list. No asynchronous backend loading state is claimed.
