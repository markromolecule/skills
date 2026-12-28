---
title: "Move shut-up-shakespeare to skills/productivity/ and Update Catalog Contracts"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "refactor/004-categorized-skills-layout"
base_commit: "cee939d"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 01: Move `shut-up-shakespeare` to `skills/productivity/` and Update Catalog Contracts

## Objective

- Relocate `skills/shut-up-shakespeare/` to `skills/productivity/shut-up-shakespeare/` and update `tests/catalog-contract.test.ts`, `tests/lint-copy.test.ts`, `evals/shut-up-shakespeare/eval.json`, and `README.md` to enforce the strict 2-level `skills/<category>/<skill-name>/SKILL.md` layout (`ADR-0005`).

## Prerequisites

- `ADR-0005` accepted.
- Active branch must match `refactor/004-categorized-skills-layout` before editing files.

## Scope & Files

- **In Scope:**
  - Move `skills/shut-up-shakespeare/**` → `skills/productivity/shut-up-shakespeare/**`.
  - `tests/catalog-contract.test.ts` — enforce strict 2-level `skills/<category>/<skill-name>/SKILL.md`, kebab-case category & skill names, non-empty category folders, globally unique skill names across categories, synced `README.md` paths, and recursive `--strict` self-lint on `README.md` and every file under `skills/productivity/shut-up-shakespeare/`.
  - `tests/lint-copy.test.ts` — update `LINT_SCRIPT_PATH` to `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs`.
  - `evals/shut-up-shakespeare/eval.json` — update `targetSkill`, `linterScript`, and `contractChecks` paths to `skills/productivity/shut-up-shakespeare/...`.
  - `README.md` — add `Category` column to `Available Skills`, update relative skill/reference/script links and CLI examples to `skills/productivity/shut-up-shakespeare/...`.
- **Out of Scope:**
  - `.github/workflows/ci.yml` (Phase 02).
  - Internal content of `skills/productivity/shut-up-shakespeare/` files (preserved unchanged).
- **Applicable Rules & Principles:** [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md).

## Tasks

- [ ] `01.1` — Move `skills/shut-up-shakespeare/` to `skills/productivity/shut-up-shakespeare/` via `git mv`.
- [ ] `01.2` — Refactor `tests/catalog-contract.test.ts` to validate strict 2-level `skills/<category>/<skill-name>/SKILL.md`, kebab-case names, non-empty category dirs, globally unique skill names, `README.md` catalog links, and `--strict` self-linting.
- [ ] `01.3` — Update `tests/lint-copy.test.ts`, `evals/shut-up-shakespeare/eval.json`, and `README.md` paths.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Strict 2-level discovery passes; zero broken relative Markdown links; `--strict` self-lint passes `0/0` on `README.md` and all 4 files inside `skills/productivity/shut-up-shakespeare/`; all 22 unit tests and 10 eval checks pass.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Relative links in `README.md` must match exact `skills/<category>/<skill-name>/...` paths; verified automatically by `catalog-contract.test.ts`. Rollback via `git revert`.
