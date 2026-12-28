---
title: "Multi-Surface Evals and Catalog Contract Checks"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/002-generalize-shut-up-shakespeare"
base_commit: "8060497"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 03: Multi-Surface Evals and Catalog Contract Checks

## Objective

- Add deterministic Markdown documentation and code-comment evaluation scenarios to `evals/shut-up-shakespeare/` and expand `tests/catalog-contract.test.ts` to self-lint `scripts/lint-copy.mjs` comments and enforce multi-surface contract invariants.

## Prerequisites

- Phase 02 (`02-generalized-skill-docs-and-metadata.md`) completed and verified.
- Active branch must match `feat/002-generalize-shut-up-shakespeare` before editing files.

## Scope & Files

- **In Scope:**
  - `evals/shut-up-shakespeare/eval.json` — add Markdown doc and code comment scenarios plus updated contract substring assertions for `SKILL.md` and `references/copy-rules-and-bans.md`.
  - `evals/shut-up-shakespeare/fixtures/` — new bad/good fixture pairs (`bad-readme-doc.md` / `good-readme-doc.md`, `bad-code-comments.ts` / `good-code-comments.ts`, `bad-python-comments.py` / `good-python-comments.py`).
  - `tests/catalog-contract.test.ts` — extend self-lint target list to include `skills/shut-up-shakespeare/scripts/lint-copy.mjs` comments.
- **Out of Scope:**
  - Changing CI workflow definitions in `.github/workflows/` (existing `pnpm test` and `pnpm eval` jobs automatically pick up the expanded tests and fixtures).
- **Applicable Rules & Principles:** [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md).

## Tasks

- [ ] `03.1` — Create bad/good fixture pairs under `evals/shut-up-shakespeare/fixtures/` for Markdown docs (`.md`), TypeScript comments (`.ts`), and Python comments (`.py`).
- [ ] `03.2` — Register the new scenarios and multi-surface contract checks in `evals/shut-up-shakespeare/eval.json`.
- [ ] `03.3` — Add `skills/shut-up-shakespeare/scripts/lint-copy.mjs` to the self-lint check in `tests/catalog-contract.test.ts`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** All 9 eval scenarios (6 UI + 1 Markdown doc + 2 code comment) fail on bad fixtures with expected rule IDs and exit `0` cleanly (`0` errors, `0` warnings under `--strict`) on good fixtures; catalog self-lint passes across docs and `lint-copy.mjs`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Good fixtures run under `--strict` in `eval.test.ts`; verify sentence word counts stay ≤ 25 words and zero warnings fire. Rollback via `git revert` of Phase 03 commit.
