---
title: "Consolidate to 2-Folder Layout, Unslop Skill Docs, and Sync Gates"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "refactor/003-simplify-shut-up-shakespeare"
base_commit: "c09c8ee"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 02: Consolidate to 2-Folder Layout, Unslop Skill Docs, and Sync Gates

## Objective

- Consolidate `skills/shut-up-shakespeare/` into the clean 2-folder, 4-file layout (`SKILL.md`, `references/rules.md`, `references/content-template.md`, `scripts/lint-copy.mjs`), unslop all skill prose and `README.md`, and sync catalog tests, eval contracts, and CI install checks atomically.

## Prerequisites

- Phase 01 (`01-refactor-linter-script.md`) completed and verified.
- Active branch must match `refactor/003-simplify-shut-up-shakespeare` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/shut-up-shakespeare/SKILL.md` — unslopped, concise (~45 lines), zero repetition, plain headings.
  - `skills/shut-up-shakespeare/references/rules.md` — merges punctuation/vocabulary/cadence bans, UI/doc/comment rules, and UI/UX layering (`DESIGN.md` vs `CONTENT.md`); all banned examples properly backticked to pass `--strict`.
  - `skills/shut-up-shakespeare/references/content-template.md` — lean `CONTENT.md` starter (~35 lines, zero duplicated slot-budget prose).
  - Delete `skills/shut-up-shakespeare/agents/openai.yaml`, `skills/shut-up-shakespeare/references/copy-rules-and-bans.md`, `skills/shut-up-shakespeare/references/ui-ux-layering.md`, and `skills/shut-up-shakespeare/templates/CONTENT.md`.
  - `README.md` — unslopped and updated with new reference links.
  - `evals/shut-up-shakespeare/eval.json` — contract checks synced to `SKILL.md`, `references/rules.md`, and `references/content-template.md`.
  - `tests/catalog-contract.test.ts` — enforce `--strict` self-lint (`0` errors, `0` warnings) across `README.md` and every `.md`/`.mjs` file under `skills/shut-up-shakespeare/`.
  - `.github/workflows/ci.yml` — update `npx-install-check` installed file assertions (`SKILL.md`, `references/rules.md`, `references/content-template.md`, `scripts/lint-copy.mjs`).
- **Out of Scope:**
  - `skills/shut-up-shakespeare/scripts/lint-copy.mjs` (completed in Phase 01).
  - `evals/shut-up-shakespeare/fixtures/*` (existing 9 scenarios remain intact).
- **Applicable Rules & Principles:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [ ] `02.1` — Create unslopped `references/rules.md` and `references/content-template.md`, rewrite `SKILL.md` (~45 lines), and delete `agents/openai.yaml`, `references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, and `templates/CONTENT.md`.
- [ ] `02.2` — Unslop and sync `README.md` links and bullets.
- [ ] `02.3` — Update `evals/shut-up-shakespeare/eval.json`, `tests/catalog-contract.test.ts` (recursive `--strict` self-lint on every skill file + `README.md`), and `.github/workflows/ci.yml`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Directory tree under `skills/shut-up-shakespeare/` has exactly 2 folders (`references/`, `scripts/`) and 4 files; every file passes `lint-copy.mjs --strict` (`0` errors, `0` warnings); zero broken relative Markdown links; all 22+ unit tests and 10 eval checks pass.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Any unbackticked banned word in `references/rules.md` or `references/content-template.md` will fail the new recursive `--strict` self-lint check immediately; fix phrasing or backtick literal banned examples. Rollback via `git revert`.
