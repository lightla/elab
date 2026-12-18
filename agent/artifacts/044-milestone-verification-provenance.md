# Milestone Verification Provenance and Evidence

## Task outcome

Guided Project verification now explicitly classifies every saved result as `learner-reported`. This source is persisted with status, the exact suggested command, evidence/output, and an ISO timestamp. Older session v2 records without a source remain compatible and normalize to `learner-reported`; local data is never promoted to an automated result based on a status string.

## Changes

- `apps/web/src/lib/project-session-store.ts`: adds the explicit `source: 'learner-reported'` discriminator. Parsing rejects empty milestone IDs, unknown statuses, commands longer than 500 characters, and invalid timestamps; evidence remains bounded to 1,000 characters.
- `apps/web/src/components/lab/guided-project-workspace.tsx`: records the provenance, presents the recorded status/time, states that Moka did not execute the learner's command, and gives a failure-recovery prompt directing learners to expected output and troubleshooting notes. A new submission replaces the previous result for that milestone.
- `scripts/check-project-session.mjs`: verifies legacy source normalization and rejects malformed timestamps/oversized commands.
- `apps/web/docs/project-studio.md`: documents the provenance contract and explicitly states that there is no automated milestone runner yet.

## Verification actually run

- `node scripts/check-guided-project.mjs` — PASS (5 guided paths).
- `node scripts/check-project-session.mjs` — PASS (legacy migration, multi-project resume, learner provenance, malformed verification rejection).
- `node scripts/check-project-flow.mjs` — PASS.
- `node scripts/check-project-generator.mjs` — PASS.
- `node apps/web/node_modules/typescript/bin/tsc --noEmit -p apps/web/tsconfig.json` — PASS.
- `git diff --check` — PASS.

## Not run / limitations

- `pnpm` is not installed in this execution environment, and the available Node runtime is v20.11.0 while the workspace documents a newer Node requirement. Therefore the normal `pnpm check:learning`, workspace lint, production build, and Playwright E2E commands were not run in this task environment. A direct Playwright CLI attempt also could not resolve an installed package entry point.
- Moka does not execute commands on a learner's machine and has no automated milestone execution service. Thus this task does not create any automated PASS records; only explicit learner-reported results are persisted. A future trusted runner must capture command, exit code, output, timestamp and runner identity before an automated result can be shown.
- Verification is still local to browser storage. Backend durability/account sync is deliberately deferred to Task 6 after durable account identity and server-side ownership controls.
