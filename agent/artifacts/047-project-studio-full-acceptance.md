# 047 — Project Studio Full Quality Gates & Acceptance (Task 8)

Date: 2026-12-18  
Scope: Task 8 — full quality-gate rerun, acceptance evidence, roadmap reconciliation and known limitations.

## Acceptance summary

**Result: PASS for the current repository quality-gate matrix.** The supported runtime was restored, the full deterministic/build/lint/typecheck/API/database/generated-starter/browser checks were executed, and two defects found during the rerun were fixed. This is a fresh run in the current environment, not merely inherited historical evidence.

Runtime used:
- Node.js v22.22.2 (.node-version).
- pnpm 10.30.1 (packageManager).
- PostgreSQL 16 service in Docker, healthy at 127.0.0.1:20483.
- Playwright Chromium installed for the current Playwright version.

The environment initially resolved the system Node 20.11.0 and did not expose pnpm on PATH. Node 22.22.2 and pnpm 10.30.1 were already installed/cached. Re-running pnpm with the matching Node runtime and forcing an offline relink restored workspace package links; no dependency lockfile changes were needed.

## Defects found and fixed during this run

1. **API public health route was unintentionally protected.** API E2E expected GET / to return 200 but received 401 from the global AuthGuard. Marked the root health/hello handler with @Public() in apps/api/src/app.controller.ts. API E2E now passes.
2. **Blueprint editor discarded its own success state after Apply.** The editor was keyed by the entire serialized Blueprint, so the successful parent update remounted it before its feedback state could render. Changed the key to the stable project slug in apps/web/src/components/lab/project-studio.tsx; editor state now survives applying a Blueprint. Updated the browser assertion to target the editor's own status region and actual success message. Desktop and mobile cases now pass.

## Current-run quality-gate evidence

| Gate | Result | Evidence |
|---|---|---|
| Runtime / package manager | PASS | Node v22.22.2; pnpm 10.30.1. |
| Deterministic learning + Project Studio checks | PASS | pnpm check:learning: lesson/content invariants, 52/52 learning map coverage, progress persistence, 5 guided paths, workflow simulator, Blueprint/generator, ZIP/path guards, project sessions and end-to-end flow logic. |
| API lint | PASS WITH WARNING | Oxlint: 0 errors, 1 existing warning (typescript(no-misused-spread) in src/sample/settings/settings.controller.ts:14). |
| Web lint | PASS | pnpm --filter web lint. |
| Web TypeScript | PASS | pnpm --filter web exec tsc --noEmit. |
| API unit tests | PASS | 65 passed; 3 DB integration tests skipped in the ordinary unit run and executed separately below. |
| API E2E | PASS | 1 passed; public root route returns 200 after the AuthGuard metadata fix. |
| PostgreSQL migration status | PASS | Prisma reports 1 migration found and database schema up to date. |
| PostgreSQL integration | PASS | 3 passed: session survives API process restart and revocation; owner isolation/revision conflict/session persistence; authenticated HTTP ownership and owner-injection rejection. |
| Workspace production build | PASS | pnpm build: Nest API build and Next.js production build; 78 static/dynamic route outputs generated. |
| Generated starter clean-room matrix | PASS | Frontend-only: 13 files, ZIP integrity, frozen-lockfile install, typecheck, Next build and HTTP smoke. Full-stack: 21 files, ZIP integrity, install, Next/Nest builds and API GET/POST/list HTTP smoke. |
| Browser E2E | PASS | 16/16 Playwright tests across desktop Chromium and mobile Chromium, including Blueprint editing, generation, local/cloud sync flows, conflicts, accessibility labels and responsive overflow. |
| Patch hygiene | PASS | git diff --check. |

## Implemented functionality evidenced in the repository

- Project Studio at /studio; idea intake produces validated Blueprint v2 with deterministic v1 migration.
- Controlled Blueprint editing across requirements, target users/constraints, MVP/later scope, vertical slice, domain entities, routes and stack. Validation, review diff, apply/revert, and derived preview refresh are present.
- Allowlisted starter manifest and ZIP generation with path, identifier, collision and size guards. It does not write into the learner's repository or execute generated commands.
- Multi-project local workspace, Blueprint JSON and workspace backup import/export, per-project learning sessions, milestone/lesson progress and resume.
- Account-backed API with durable accounts/sessions, authenticated owner-scoped project/session endpoints, payload quotas, revisions and conflict detection.
- Opt-in/manual account sync, offline/retry handling, whole-snapshot conflict choice and local backup recovery.
- Milestone verification provenance remains learner-reported; the browser does not execute verification commands or mislabel learner evidence as automated PASS.

## Remaining limitations / not delivered

1. API lint has one non-blocking warning in the existing sample settings controller; no lint errors.
2. Browser sync E2E mocks API endpoints. PostgreSQL integration independently tests real API/database persistence, but a deployed multi-device staging soak is still required.
3. Sync is manual/opt-in; no background sync, service-worker queue or automatic login sync.
4. Conflict resolution selects a whole local or cloud snapshot; no field-level merge. Cloud deletion/tombstones are deferred.
5. Backup JSON is plaintext; encryption, retention policy and restore drills are absent.
6. No trusted browser-side command executor for automated milestone verification.
7. Blueprint generation uses deterministic rules/templates, not AI requirement discovery. Generator supports allowlisted stacks only.
8. Generated NestJS starter remains educational/in-memory and is not production-hardened.
9. Accessibility coverage includes semantic/keyboard/responsive checks; no axe audit, screen-reader certification or physical-device certification is claimed.
10. Operational follow-ups remain: distributed login throttling before horizontal scaling, expired-session/project cleanup, retention policy, deployment backup/restore and staging soak.

## Acceptance decision

**Task 8 quality gates pass in this run.** Build, lint (with one warning), TypeScript, API unit/E2E, PostgreSQL integration, browser E2E and both generated-starter clean-room variants have current evidence. Release readiness beyond this repository-level matrix remains subject to the production/operational limitations above.
