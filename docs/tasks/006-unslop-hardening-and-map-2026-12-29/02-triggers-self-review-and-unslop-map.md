---
title: "Polish Triggers, Pass-2 Self-Review, and Optional UNSLOP-MAP.md Template"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/006-unslop-hardening-and-map"
base_commit: "2333b27"
status: done # planned | in-progress | done
commit: "a6465aa" # optional short SHA recorded at closeout
created: "2026-12-29"
tags: [task, phase]
---

# Phase 02: Polish Triggers, Pass-2 Self-Review, and Optional `UNSLOP-MAP.md` Template

## Objective

- Upgrade `SKILL.md` with sharper everyday triggers (`button text`, `error messages`, `sounds AI-written`), add pstack's non-regex self-review checks (vague attribution, forced groups of three, generic endings) to `SKILL.md` and `references/rules.md`, introduce `references/unslop-map-template.md` for optional consumer `UNSLOP-MAP.md` generation, and sync `evals/` and `README.md`.

## Prerequisites

- Phase 01 (`01-hype-linter-patterns-and-tests.md`) completed and verified.
- Active branch must match `feat/006-unslop-hardening-and-map` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/shut-up-shakespeare/references/unslop-map-template.md` — concise ≤ 60-line starter template for consumer `UNSLOP-MAP.md` (links to `CONTENT.md` / `DESIGN.md`, Audited Surfaces table, Verified Fact Pointers, Exempt Paths).
  - `skills/productivity/shut-up-shakespeare/SKILL.md` — refine `description` triggers (`button text`, `error messages`, `UI strings`, `READMEs`, `guides`, `specs`, `ADRs`, `code comments`, `when text sounds AI-written`), add vague attribution / forced groups of three / generic endings to Pass-2 self-review, and note optional `UNSLOP-MAP.md` for multi-file audits (budget ≤ 80 lines).
  - `skills/productivity/shut-up-shakespeare/references/rules.md` — add the new hype terms, `Not only X, but also Y`, and the 3 non-regex checks (budget ≤ 120 lines).
  - `evals/shut-up-shakespeare/prompts.json` & `evals/shut-up-shakespeare/eval.json` — add Tier-2 trigger checks for `button text`, `error messages`, and `sounds AI-written`, plus contract check for `references/unslop-map-template.md`.
  - `README.md` — mention optional `UNSLOP-MAP.md` starter cleanly (passing `--strict` self-lint `0/0`).
- **Out of Scope:**
  - `scripts/lint-copy.mjs` (completed in Phase 01) and `.github/workflows/ci.yml` (already discovers all files in `references/` generically per `ADR-0006`!).
- **Applicable Rules & Principles:** [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [x] `02.1` — Create `skills/productivity/shut-up-shakespeare/references/unslop-map-template.md` (≤ 60 lines, `--strict` clean `0/0`).
- [x] `02.2` — Update `SKILL.md` (≤ 80 lines) with concrete triggers, Pass-2 non-regex checks (vague attribution, forced groups of three, generic endings), and optional `UNSLOP-MAP.md` guidance.
- [x] `02.3` — Update `references/rules.md` (≤ 120 lines), `evals/shut-up-shakespeare/{eval.json,prompts.json}`, and `README.md`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run`
- **Test Cases:** `SKILL.md` ≤ 80 lines; all `references/*.md` ≤ 120 lines; every catalog file & `README.md` passes `--strict` `0/0`; Tier-2 trigger checks cover `button text`, `error messages`, and `sounds AI-written`; generic CI `npx` loop installs `unslop-map-template.md` automatically.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `references/rules.md` ≤ 120 lines (currently 95 lines) by grouping hype synonyms tightly in the existing table and backticking every literal banned term. Rollback via `git revert`.
