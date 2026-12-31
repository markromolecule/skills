---
title: "Split references/surfaces.md, Rewrite rules.md (R01-R28), and Upgrade SKILL.md"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/007-stable-rules-and-craft-checks"
base_commit: "ba4a3d7"
status: done # planned | in-progress | done
commit: "4ff00c7" # optional short SHA recorded at closeout
created: "2026-12-31"
tags: [task, phase]
---

# Phase 02: Split `references/surfaces.md`, Rewrite `rules.md` (`R01`–`R28`), and Upgrade `SKILL.md`

## Objective

- Extract per-surface rules into `references/surfaces.md`, reorganize `references/rules.md` around stable `R01`–`R28` rule IDs (never renumbered; removed rules leave gaps), and upgrade `SKILL.md` with Pass-2 craft guidance and rule-ID citations while staying under `ADR-0006` caps and `--strict` `0/0`.

## Prerequisites

- Phase 01 (`01-stable-rule-ids-and-linter-checks.md`) completed and verified.
- Active branch must match `feat/007-stable-rules-and-craft-checks` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/shut-up-shakespeare/references/surfaces.md`: New reference file (`<= 60` lines) holding UI Copy Budgets, UI/UX Skill Layering, Markdown Docs, and Code Comments.
  - `skills/productivity/shut-up-shakespeare/references/rules.md`: Rewrite (`<= 120` lines) around stable `R01`–`R28` IDs (Pass-1 errors `R01`–`R08`, Pass-1 warnings `R09`–`R12`, Pass-2 craft rules `R13`–`R28`) plus the expanded banned-word table and explicit stability note (`removed rules leave a gap`).
  - `skills/productivity/shut-up-shakespeare/SKILL.md`: Upgrade (`<= 80` lines) to keep auto-triggerable description, link both `references/rules.md` and `references/surfaces.md`, reference `R01`–`R28` in Pass 1 / Pass 2 (`Surface | Rule | Before | After | Why` summary table), and dogfood straight quotes/plain phrasing.
  - `evals/shut-up-shakespeare/eval.json`: Update `contractChecks` in this same phase so moving surface sections from `rules.md` to `surfaces.md` keeps `pnpm eval` 100% green on its own commit.
- **Out of Scope:**
  - New Tier-1 fixtures and Tier-3 behavioral case (Phase 03).
- **Applicable Rules & Principles:** [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`ADR-0007`](../../adr/ADR-0007-stable-rule-ids-and-surfaces-split.md), [`plain-writing.md`](../../../.context-factory/rules/global/plain-writing.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md).

## Tasks

- [x] `02.1`: Create `skills/productivity/shut-up-shakespeare/references/surfaces.md` (`<= 60` lines, `--strict` `0/0`).
- [x] `02.2`: Rewrite `skills/productivity/shut-up-shakespeare/references/rules.md` (`<= 120` lines, `--strict` `0/0`) with stable IDs `R01`–`R28` and full banned-word replacements.
- [x] `02.3`: Upgrade `skills/productivity/shut-up-shakespeare/SKILL.md` (`<= 80` lines, `--strict` `0/0`) and sync `evals/shut-up-shakespeare/eval.json` `contractChecks` for `SKILL.md`, `rules.md`, and `surfaces.md`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** `wc -l SKILL.md <= 80`, all `references/*.md <= 120`, zero broken links, every catalog file + `README.md` passes `--strict` `0/0`, `eval.json` contract checks pass.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep every literal banned word, emoji, curly quote, and phrase example inside backticks so `--strict` self-lint stays `0/0`. Rollback via `git revert`.
