---
title: "Refactor scripts/lint-copy.mjs for Compactness and Clarity"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "refactor/003-simplify-shut-up-shakespeare"
base_commit: "c09c8ee"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 01: Refactor `scripts/lint-copy.mjs` for Compactness and Clarity

## Objective

- Shrink and simplify `skills/shut-up-shakespeare/scripts/lint-copy.mjs` (~1,036 → ~450 lines) by eliminating duplicated scan/matching loops and verbose manual inflection boilerplate while preserving 100% of exported symbols, CLI flags, exit codes, and zero-dependency guarantees.

## Prerequisites

- `ADR-0004` accepted.
- Active branch must match `refactor/003-simplify-shut-up-shakespeare` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/shut-up-shakespeare/scripts/lint-copy.mjs` — compact `INFLATED_VOCABULARY` builder, shared quoted-string skip helper, shared regex finding collector, concise comments that pass `--strict` self-lint.
- **Out of Scope:**
  - Skill folder layout, Markdown docs, `README.md`, `evals/`, `tests/`, and `.github/workflows/ci.yml` (Phase 02).
- **Applicable Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [ ] `01.1` — Replace the manually expanded 90-line `INFLATED_VOCABULARY` literal with a compact declarative word-family table built into the exact same frozen key→suggestion map.
- [ ] `01.2` — Extract shared helpers for scanning quoted strings (`skipQuoted`) and collecting regex rule findings (`collectMatches`), deduplicating C-style/hash comment scanning and `lintCopy` rule loops.
- [ ] `01.3` — Keep comments inside `lint-copy.mjs` brief and why-focused; verify `node skills/shut-up-shakespeare/scripts/lint-copy.mjs --file skills/shut-up-shakespeare/scripts/lint-copy.mjs --strict` exits `0` (`0` errors, `0` warnings).

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** All existing 22 unit tests and 10 eval checks pass unchanged; `wc -l skills/shut-up-shakespeare/scripts/lint-copy.mjs` drops substantially (target ≤ 500 lines); zero non-`node:*` imports.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Compact inflection builder must produce identical keys and suggestions for every entry in `INFLATED_VOCABULARY`; verify with a quick equivalence assertion before committing. Rollback via `git revert`.
