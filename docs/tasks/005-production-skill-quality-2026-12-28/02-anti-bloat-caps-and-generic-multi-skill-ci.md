---
title: "Mechanical Anti-Bloat Caps and Generic Multi-Skill CI Discovery"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/005-production-skill-quality"
base_commit: "ada1f7f"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 02: Mechanical Anti-Bloat Caps and Generic Multi-Skill CI Discovery

## Objective

- Enforce mechanical anti-bloat caps (`SKILL.md <= 80` lines, `references/*.md <= 120` lines, `description` 40–1024 chars) and remove hardcoded single-skill assumptions from `tests/catalog-contract.test.ts` and `.github/workflows/ci.yml`.

## Prerequisites

- Phase 01 (`01-semantic-linter-rules-and-skill-upgrade.md`) completed and verified.
- Active branch must match `feat/005-production-skill-quality` before editing files.

## Scope & Files

- **In Scope:**
  - `tests/catalog-contract.test.ts` — enforce `SKILL.md <= 80` lines, `references/*.md <= 120` lines, `name <= 64` chars, `description` 40–1024 chars per `agentskills.io`, and generically self-lint `README.md` plus every `.md`/`.mjs` file across all discovered skills (discovering `lint-copy.mjs` dynamically rather than hardcoding `productivity/shut-up-shakespeare`).
  - `.github/workflows/ci.yml` — generalize `npx-install-check` to install all discovered skills in one pass, verify every installed `.claude/skills/<skill-name>/SKILL.md` exists (plus all `references/` files copied), and smoke-test any installed `scripts/lint-copy.mjs`.
- **Out of Scope:**
  - `evals/` Tier-2/Tier-3 files, `package.json`, `README.md` (Phase 03).
- **Applicable Rules & Principles:** [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md).

## Tasks

- [ ] `02.1` — Add anti-bloat line-count and frontmatter length guards (`name <= 64`, `description` 40–1024 chars, `SKILL.md <= 80` lines, `references/*.md <= 120` lines) to `tests/catalog-contract.test.ts`.
- [ ] `02.2` — Refactor the `--strict` self-lint test in `tests/catalog-contract.test.ts` to discover `lint-copy.mjs` and lint every `.md`/`.mjs` file across all catalog skills generically.
- [ ] `02.3` — Generalize `.github/workflows/ci.yml` `npx-install-check` so adding future skills automatically installs and verifies every skill with zero CI edits; verify with local `git archive` run.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` + local `npx-install-check` run
- **Test Cases:** All existing skills pass caps and generic self-lint; `tests/workflows.test.ts` stays green; local generic `npx skills` install loop verifies every skill cleanly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `ci.yml` job names, triggers, and permissions unchanged so `tests/workflows.test.ts` stays green. Rollback via `git revert`.
