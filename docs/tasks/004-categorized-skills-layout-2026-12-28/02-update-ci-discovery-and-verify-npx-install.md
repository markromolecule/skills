---
title: "Update CI npx skills Discovery for 2-Level Categories"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "refactor/004-categorized-skills-layout"
base_commit: "cee939d"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 02: Update CI `npx skills` Discovery for 2-Level Categories

## Objective

- Update `.github/workflows/ci.yml` (`npx-install-check`) to discover skills at `skills/*/*/SKILL.md`, verify `npx skills@latest add --list` reports exact skill count and names with zero harness leaks, and verify flattened consumer install of `shut-up-shakespeare`.

## Prerequisites

- Phase 01 (`01-move-skill-and-update-catalog-contracts.md`) completed and verified.
- Active branch must match `refactor/004-categorized-skills-layout` before editing files.

## Scope & Files

- **In Scope:**
  - `.github/workflows/ci.yml` — update `EXPECTED_COUNT` and skill-name loop in `npx-install-check` from 1-level `skills/*/` to 2-level `skills/*/*/SKILL.md` (`find skills -mindepth 3 -maxdepth 3 -name SKILL.md`).
  - `docs/context/CONTEXT-MAP.md` — update `Key Codebase Pointers` description from flat `skills/<name>/` to categorized `skills/<category>/<name>/` (`skills/productivity/shut-up-shakespeare/`).
- **Out of Scope:**
  - `.github/workflows/release.yml` (calls `npx skills@latest add` / `pnpm test` / `pnpm eval` generically; check to confirm zero hardcoded flat paths).
- **Applicable Rules & Principles:** [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md).

## Tasks

- [ ] `02.1` — Update `.github/workflows/ci.yml` `npx-install-check` to count and verify `skills/*/*/SKILL.md` entries while asserting flattened consumer install to `.claude/skills/shut-up-shakespeare/`.
- [ ] `02.2` — Sync `Key Codebase Pointers` in `docs/context/CONTEXT-MAP.md`.
- [ ] `02.3` — Run the exact CI `npx-install-check` shell steps locally against `git archive HEAD` to verify live discovery and install end-to-end.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` + local `npx-install-check` run
- **Test Cases:** `npx skills@latest add "$SRC_DIR" --list` reports `Found 1 skill` (`shut-up-shakespeare`), zero private harness leaks (`grill-with-docs`, `execute`, `ship`), flattened install creates `.claude/skills/shut-up-shakespeare/{SKILL.md,references/rules.md,references/content-template.md,scripts/lint-copy.mjs}`, and installed `lint-copy.mjs` exits `0` / `1` on clean / dirty copy.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Check `.github/workflows/release.yml` for any hardcoded `skills/shut-up-shakespeare` path before closing Phase 02. Rollback via `git revert`.
