---
title: "Add AI-Tells Tier-1 Fixtures and Tier-3 Behavioral Eval Coverage"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/007-stable-rules-and-craft-checks"
base_commit: "ba4a3d7"
status: done # planned | in-progress | done
commit: "12d8094" # optional short SHA recorded at closeout
created: "2026-12-31"
tags: [task, phase]
---

# Phase 03: Add AI-Tells Tier-1 Fixtures and Tier-3 Behavioral Eval Coverage

## Objective

- Lock in end-to-end deterministic Tier-1 fixtures and Tier-3 offline behavioral eval coverage for the new rules (`R03`, `R04`, `R05`, `R06`, `R09`, `R11`) and `references/surfaces.md`.

## Prerequisites

- Phase 02 (`02-rule-ids-surfaces-and-skill-docs.md`) completed and verified.
- Active branch must match `feat/007-stable-rules-and-craft-checks` before editing files.

## Scope & Files

- **In Scope:**
  - `evals/shut-up-shakespeare/fixtures/bad-ai-tells.md` & `good-ai-tells.md`: New Tier-1 bad/good fixture pair testing decorative emojis (`R03`), expanded AI vocabulary/metaphors (`R04`), `not just X, but Y` / `stands as a` / `boasts` (`R05`), chatbot/sycophancy phrases (`R06`), curly quotes (`R09`), and trailing `-ing` fluff (`R11`).
  - `evals/shut-up-shakespeare/eval.json`: Register the `ai-tells-and-craft-doc` copy scenario.
  - `evals/shut-up-shakespeare/prompts.json`: Include `skills/productivity/shut-up-shakespeare/references/surfaces.md` in `references` and add a 5th behavioral case (`ai-tells-cleanup`) verifying emojis, chatbot openers/closers, curly quotes, corporate metaphors, and trailing `-ing` removal.
  - `evals/shut-up-shakespeare/eval.test.ts`: Extend the offline E2E mock server and assertions to cover the 5th behavioral case (`comparisons.length === 5`).
- **Out of Scope:**
  - `.github/workflows/ci.yml` (generic `references/*` discovery already picks up `surfaces.md` automatically) and `README.md` (already catalog-generalized in PR #7).
- **Applicable Rules & Principles:** [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`ADR-0007`](../../adr/ADR-0007-stable-rule-ids-and-surfaces-split.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`testing.md`](../../../.context-factory/rules/typescript/api/testing.md), [`testing-data-access-layer.md`](../../../.context-factory/rules/typescript/database/testing-data-access-layer.md).

## Tasks

- [x] `03.1`: Add `bad-ai-tells.md` and `good-ai-tells.md` fixtures and register `ai-tells-and-craft-doc` in `evals/shut-up-shakespeare/eval.json`.
- [x] `03.2`: Add `references/surfaces.md` and the `ai-tells-cleanup` behavioral case in `evals/shut-up-shakespeare/prompts.json`, and update `evals/shut-up-shakespeare/eval.test.ts` offline E2E mock/assertions.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run`
- **Test Cases:** `bad-ai-tells.md` exits `1` triggering all 6 new/expanded rules (`R03`, `R04`, `R05`, `R06`, `R09`, `R11`); `good-ai-tells.md` passes `--strict` `0/0`; `DRY-RUN` reports `triggers=PASS` and `behavioral=5`; `npx skills` archive install verifies `surfaces.md` ships cleanly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `evals/run-behavioral.ts` offline tests 100% deterministic with zero external network calls. Rollback via `git revert`.
