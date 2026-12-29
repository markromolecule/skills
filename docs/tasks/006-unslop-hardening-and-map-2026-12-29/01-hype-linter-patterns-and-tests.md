---
title: "Add Hype Linter Patterns and Failing Unit Tests"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/006-unslop-hardening-and-map"
base_commit: "2333b27"
status: done # planned | in-progress | done
commit: "d38efff" # optional short SHA recorded at closeout
created: "2026-12-29"
tags: [task, phase]
---

# Phase 01: Add Hype Linter Patterns and Failing Unit Tests

## Objective

- Catch `"Not only fast but also simple"`, `"A powerful, world-class solution"`, and close hype siblings (`best-in-class`, `industry-leading`, `state-of-the-art`, `next-generation`, `groundbreaking`) in `scripts/lint-copy.mjs`, locked in by dedicated unit tests in `tests/lint-copy.test.ts`.

## Prerequisites

- `CONTEXT.md` `status: ready`.
- Active branch must match `feat/006-unslop-hardening-and-map` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs` — generalize antithesis cadence regex to match `not only ... but also` alongside `not just ...`; add `powerful`, `world-class`, `best-in-class`, `industry-leading`, `state-of-the-art`, `next-generation`, and `groundbreaking` to `VOCAB_FAMILIES`.
  - `tests/lint-copy.test.ts` — add dedicated failing tests for `"Not only fast but also simple"`, `"A powerful, world-class solution"`, and the sibling hype words (plus allowlist escape hatch verification).
- **Out of Scope:**
  - `SKILL.md`, `references/rules.md`, `references/unslop-map-template.md`, `evals/`, and `README.md` (Phase 02).
- **Applicable Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [x] `01.1` — Update `AI_CADENCE_PATTERNS` in `scripts/lint-copy.mjs` to catch `not only ... but also` (including optional comma before `but also`) and add the 7 hype terms to `VOCAB_FAMILIES`.
- [x] `01.2` — Add dedicated failing tests in `tests/lint-copy.test.ts` asserting `"Not only fast but also simple"` fails with `no-ai-cadence`, `"A powerful, world-class solution"` fails with `no-inflated-vocabulary` on both `powerful` and `world-class`, and sibling hype words fail cleanly.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Exact user strings `"Not only fast but also simple"` and `"A powerful, world-class solution"` exit `1` via CLI and unit API; all existing clean fixtures and strict self-lint files remain `0/0`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `"not only ... but also"` bounded (`[^.!?\n]{1,60}`) to prevent ReDoS backtracking. Rollback via `git revert`.
