---
title: "Repo Toolchain, Hygiene, and Flat Skill Catalog Layout"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/001-public-skills-foundation"
base_commit: "1f565bf"
status: done
commit: ""
created: "2026-12-27"
tags: [task, phase, setup]
---

# Phase 01: Repo Toolchain, Hygiene, and Flat Skill Catalog Layout

## Objective

- Establish the `pnpm` + TypeScript + Prettier toolchain, track a clean `.gitignore` preserving personal harness exclusions, create `CHANGELOG.md`, and flatten `skills/engineering/shut-up-shakespeare/` to `skills/shut-up-shakespeare/` per [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md).

## Prerequisites

- None.
- Active branch must match `feat/001-public-skills-foundation` before editing files.

## Scope & Files

- **In Scope:**
  - `.gitignore` — track clean ignore rules (exclude `.agents`, `.claude`, `AGENTS.md`, `CLAUDE.md`, `evals/results/`, `node_modules/`, `.DS_Store`; remove self-ignore line).
  - `package.json`, `pnpm-lock.yaml` — define `pnpm` package metadata (`"private": true`, `"type": "module"`, `"version": "0.1.0"`), scripts (`format`, `format:check`, `typecheck`, `test`, `eval`), and minimal devDependencies (`typescript`, `@types/node`, `prettier`).
  - `tsconfig.json`, `types/catalog.d.ts` — strict compiler settings (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noEmit`, NodeNext/ESM for Node 22+) and shared test/eval contract types.
  - `.prettierrc`, `.prettierignore` — consistent formatting excluding `.context-factory/`, `evals/results/`, `pnpm-lock.yaml`.
  - `CHANGELOG.md` — Keep a Changelog scaffold with `[Unreleased]`.
  - `skills/shut-up-shakespeare/` — move existing stub from `skills/engineering/shut-up-shakespeare/` and delete empty `skills/engineering/` and `skills/productivity/` folders.
- **Out of Scope:**
  - Authoring final `shut-up-shakespeare` skill instructions, copy-linter, tests, evals, or GitHub Actions workflows.
- **Applicable Rules & Principles:** [`naming-conventions.md`](../../../.context-factory/rules/global/naming-conventions.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`module-and-imports.md`](../../../.context-factory/rules/typescript/common/module-and-imports.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [x] `01.1` — Update `.gitignore` (remove self-ignore; ignore `.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `evals/results/`, `node_modules/`, `.DS_Store`).
- [x] `01.2` — Move `skills/engineering/shut-up-shakespeare/` to `skills/shut-up-shakespeare/` via `git mv` and remove empty `skills/engineering/` and `skills/productivity/` directories.
- [x] `01.3` — Create `package.json`, `tsconfig.json`, `types/catalog.d.ts`, `.prettierrc`, `.prettierignore`, `CHANGELOG.md`, and generate `pnpm-lock.yaml` via `pnpm install`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && git check-ignore .agents .claude AGENTS.md CLAUDE.md evals/results/`
- **Test Cases:** Confirm `.gitignore` is tracked (`git status`), personal harness files stay ignored, `skills/shut-up-shakespeare/SKILL.md` exists, and no nested category folders remain under `skills/`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Removing `.gitignore`'s self-ignore could accidentally stage harness files if rules are mistyped; mitigate by verifying `git status --short` and `git check-ignore` before staging. Rollback: `git reset --hard 1f565bf`.
