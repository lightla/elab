# Roadmap — Project Studio

Updated: 2026-12-18  
Current status: repository quality-gate matrix passed on Node 22.22.2 / pnpm 10.30.1. One non-blocking API lint warning remains. Production/operational follow-ups are tracked below. See [acceptance report 047](../agent/artifacts/047-project-studio-full-acceptance.md).

## P0 — Reproducible release acceptance

- [x] Run with Node.js >=22.12.0 and pnpm 10.30.1 from the frozen lockfile.
- [x] Pass workspace lint, web TypeScript, API unit/E2E tests and production builds (API lint has one non-blocking warning).
- [x] Complete generated starter clean-room matrix for frontend-only and full-stack variants: install, typecheck, Next/Nest build and HTTP smoke.
- [x] Re-run PostgreSQL migration/restart/ownership/revision tests against the running local PostgreSQL 16 container; migration status is up to date and integration tests pass. Repeat against staging before rollout.
- [x] Capture browser E2E evidence on desktop and mobile using Chromium: 16/16 passed.

## P1 — Operational safety

- [ ] Shared/distributed login throttling before horizontal scaling.
- [ ] Cleanup and retention policy for expired auth sessions and soft-deleted projects.
- [ ] Backup encryption or an explicit secure-storage policy; rehearse backup/restore.
- [ ] Multi-device staging soak test for sync, offline recovery, retries and revision conflicts.
- [ ] Cloud delete/undelete and tombstone reconciliation with explicit confirmation.

## P2 — Learning and UX quality

- [ ] Add a trusted isolated runner for automated milestone verification; preserve learner-reported provenance separately.
- [ ] Consider field-level Blueprint/session merge with reviewable diffs.
- [ ] Add axe checks and manual keyboard/screen-reader audits.
- [ ] Expand deterministic generated-starter fixtures and compatibility coverage across supported stack presets.
- [ ] Remove the remaining API lint warning in apps/api/src/sample/settings/settings.controller.ts.

## Delivered capabilities

- [x] Local-first multi-project workspace, Blueprint v1/v2 parsing and Blueprint v2 editor.
- [x] Allowlisted starter generation, ZIP preview/export and unsafe-path/size validation.
- [x] Per-project learning session, milestone evidence and resume.
- [x] Account-owned API with durable sessions, ownership checks, quotas and revision conflict detection.
- [x] Opt-in manual local-to-cloud sync, offline/retry/conflict handling and backup import/export.
- [x] Current-run repository quality gates, PostgreSQL integration and desktop/mobile browser E2E.

## Explicitly not delivered

- Background sync/service-worker queue; cloud-delete/tombstones; field-level merge.
- Automated milestone command execution.
- Production-ready generated NestJS service or unrestricted arbitrary stack generation.
- Backup encryption, operational retention/restore drills and multi-device rollout certification.
- Full accessibility certification.
