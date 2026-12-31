---
title: "Add Stable Rule IDs (R01-R12), Expanded AI-Tell Checks, and Tests"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/007-stable-rules-and-craft-checks"
base_commit: "ba4a3d7"
status: done # planned | in-progress | done
commit: "15894c8" # optional short SHA recorded at closeout
created: "2026-12-31"
tags: [task, phase]
---

# Phase 01: Add Stable Rule IDs (`R01`–`R12`), Expanded AI-Tell Checks, and Tests

## Objective

- Emit stable `ruleId` (`R01`–`R12`) on every `CopyLintFinding`, implement the expanded mechanical errors and warnings in `scripts/lint-copy.mjs`, update `types/catalog.d.ts`, and verify with unit/CLI tests.

## Prerequisites

- `CONTEXT.md` `status: ready` and `ADR-0007` `status: accepted`.
- Active branch must match `feat/007-stable-rules-and-craft-checks` before editing files.

## Scope & Files

- **In Scope:**
  - `types/catalog.d.ts`: Add required `readonly ruleId: string` to `CopyLintFinding`.
  - `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs`: Export `RULE_IDS` (`R01`–`R12`), include `ruleId` on every finding and `[Rxx/rule]` in `formatLintResult`, add `R03` decorative emojis (excluding `©®™℠✓✔✗✘×`), `R04` 10 AI words + `north star`/`flywheel`/`nexus`, `R05` `not just X, but Y` + `stands as a` + `boasts`, `R06` chatbot/sycophancy phrases, `R09` curly quotes warning, and `R11` trailing `-ing` fluff warning.
  - `tests/lint-copy.test.ts`: Assert `ruleId` in `parseCopyLintFinding`, update the doc-slop `crucial` case cleanly, and add comprehensive unit/CLI tests for all new errors, warnings, `--strict` elevation, emoji exclusions, and masked-span safety.
  - `evals/shut-up-shakespeare/eval.test.ts`: Update `parseCopyLintFinding` to validate `ruleId` so `pnpm eval` stays green at the end of Phase 01.
- **Out of Scope:**
  - `SKILL.md`, `references/rules.md`, `references/surfaces.md`, and new eval fixtures/contracts (Phases 02–03).
- **Applicable Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`testing.md`](../../../.context-factory/rules/typescript/api/testing.md), [`testing-data-access-layer.md`](../../../.context-factory/rules/typescript/database/testing-data-access-layer.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md).

## Tasks

- [x] `01.1`: Update `CopyLintFinding` in `types/catalog.d.ts` and `parseCopyLintFinding` in `tests/lint-copy.test.ts` and `evals/shut-up-shakespeare/eval.test.ts` to enforce `ruleId`.
- [x] `01.2`: Add `RULE_IDS` (`R01`–`R12`), `[Rxx/rule]` CLI formatting, and the new error (`R03`, `R04`, `R05`, `R06`) and warning (`R09`, `R11`) checks in `scripts/lint-copy.mjs`.
- [x] `01.3`: Add dedicated unit and CLI tests in `tests/lint-copy.test.ts` covering every new rule, legal-symbol emoji exclusions (`©`, `®`, `™`, `✔`), normal `-ing` false-positive safety, curly quotes in masked code blocks, and `--strict` elevation.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** All new patterns fail with exact `ruleId` (`R03`, `R04`, `R05`, `R06`, `R09`, `R11`), `©`/`®`/`™`/`✔` pass cleanly, existing clean fixtures & catalog `--strict` self-lint remain `0/0`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `"not just X, but Y"` bounded (`[^.!?\n]{1,60}`) to prevent ReDoS backtracking; verify `eval.test.ts` passes before committing. Rollback via `git revert`.
