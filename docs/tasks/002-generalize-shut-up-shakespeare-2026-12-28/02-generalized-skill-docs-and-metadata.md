---
title: "Generalized Skill Core, Compact References, and Metadata Sync"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/002-generalize-shut-up-shakespeare"
base_commit: "8060497"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 02: Generalized Skill Core, Compact References, and Metadata Sync

## Objective

- Refactor `skills/shut-up-shakespeare/SKILL.md` into a lean universal anti-slop core (≤ 75 lines) with conditional `CONTENT.md` and on-demand surface guidance across UI copy, Markdown docs, and code comments, keeping `references/`, `agents/openai.yaml`, and `README.md` concise and synced.

## Prerequisites

- Phase 01 (`01-linter-doc-slop-and-comment-extraction.md`) completed and verified.
- Active branch must match `feat/002-generalize-shut-up-shakespeare` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/shut-up-shakespeare/SKILL.md` — universal anti-slop core (≤ 75 lines), surface routing table (UI copy, Markdown docs, code comments), conditional `CONTENT.md` rule, linter usage for text/Markdown/code files, `Before | After | Why` reporting, and updated tags/description.
  - `skills/shut-up-shakespeare/references/copy-rules-and-bans.md` — concise universal bans (including doc-slop patterns) + compact per-surface rules (UI slot budgets, Markdown doc rules, code comment rules).
  - `skills/shut-up-shakespeare/agents/openai.yaml` — updated description and default prompt for multi-surface unslopping.
  - `README.md` — synced skill summary, tags, and highlight bullets covering UI copy, Markdown docs, and code comments.
- **Out of Scope:**
  - `skills/shut-up-shakespeare/references/ui-ux-layering.md` and `templates/CONTENT.md` ownership boundaries (keep intact; only touch if a broken link or terminology mismatch exists).
  - `evals/shut-up-shakespeare/` and `tests/catalog-contract.test.ts` (Phase 03).
- **Applicable Rules & Principles:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md).

## Tasks

- [ ] `02.1` — Rewrite `skills/shut-up-shakespeare/SKILL.md` (≤ 75 lines) with universal anti-slop core, 3-surface routing table, conditional `CONTENT.md` procedure (required/scaffolded for UI copy; read if present on docs/comments), and preserved reference/script links.
- [ ] `02.2` — Update `skills/shut-up-shakespeare/references/copy-rules-and-bans.md` concisely with doc/prose AI-slop bans, Markdown documentation rules (front-load facts, cut throat-clearing, prefer concrete lists/tables/commands), and code comment rules (explain _why_/invariants, cut syntax narration and filler JSDoc).
- [ ] `02.3` — Sync `skills/shut-up-shakespeare/agents/openai.yaml` and `README.md` tags, summary, and CLI examples.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** `SKILL.md` ≤ 75 lines; `README.md`, `SKILL.md`, and `ui-ux-layering.md` pass `lint-copy.mjs` with 0 errors; zero broken relative links; all existing `eval.json` contract substrings remain satisfied.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Over-expanding `SKILL.md` or `copy-rules-and-bans.md` defeats the anti-bloat goal; verify line count and conciseness before committing. Rollback via `git revert` of Phase 02 commit.
