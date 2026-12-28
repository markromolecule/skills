---
title: "Semantic Slop Linter Rules and Production SKILL.md Upgrade"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/005-production-skill-quality"
base_commit: "ada1f7f"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 01: Semantic Slop Linter Rules and Production `SKILL.md` Upgrade

## Objective

- Upgrade `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs`, `SKILL.md`, and `references/rules.md` with high-precision semantic filler detection, explicit `Use when / Do not use` triggers, 3 contrasting `Bad → Good` examples, Pass-2 Deletion/Fact verification, and "run, do not read" script guidance while keeping `--strict` self-lint at `0/0`.

## Prerequisites

- `ADR-0006` accepted.
- Active branch must match `feat/005-production-skill-quality` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs` — add comment-only narration errors (`// Here we ...`, `// This function/method/class ...`), weak filler errors (`allows you to easily`, `designed to help you`, `ensures that your`), and `in order to` soft warning (escalated to error under `--strict`).
  - `skills/productivity/shut-up-shakespeare/SKILL.md` — trigger-first `description` (`Use when... Do not use...`, ≤ 1024 chars), 3 contrasting `Bad → Good` pairs (UI, Doc, Comment), Pass-2 Deletion/Fact check, and "run, do not read" script note (≤ 80 lines).
  - `skills/productivity/shut-up-shakespeare/references/rules.md` — document the new semantic filler tells and Pass-2 checks (≤ 120 lines, passes `--strict` `0/0`).
  - `tests/lint-copy.test.ts` — unit tests for comment-only narration detection (and non-comment prose immunity), weak filler errors, and `in order to` warning vs `--strict` error.
- **Out of Scope:**
  - `tests/catalog-contract.test.ts`, `.github/workflows/ci.yml` (Phase 02).
  - `evals/` Tier-2/Tier-3 assets and `package.json` / `README.md` (Phase 03).
- **Applicable Rules & Principles:** [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md).

## Tasks

- [ ] `01.1` — Add `COMMENT_NARRATION_PATTERNS` (active only when `codeCommentStyle !== null`), weak filler error patterns, and `in order to` warning pattern (`no-wordy-filler`) to `scripts/lint-copy.mjs`.
- [ ] `01.2` — Add unit tests in `tests/lint-copy.test.ts` verifying comment-only narration triggers in code comments without firing on normal Markdown prose, weak filler errors, and `in order to` warning vs `--strict`.
- [ ] `01.3` — Upgrade `SKILL.md` (≤ 80 lines) and `references/rules.md` (≤ 120 lines), ensuring every file in `skills/productivity/shut-up-shakespeare/` passes `--strict` self-lint `0/0`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Comment narration flagged in `.ts`/`.py` comments and ignored in `.md` prose; `"allows you to easily"` / `"designed to help you"` / `"ensures that your"` fail with exit `1`; `"in order to"` warns by default and fails under `--strict`; `SKILL.md` ≤ 80 lines and `rules.md` ≤ 120 lines.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `references/rules.md` ≤ 120 lines and backtick all literal banned examples so `--strict` self-lint stays `0/0`. Rollback via `git revert`.
