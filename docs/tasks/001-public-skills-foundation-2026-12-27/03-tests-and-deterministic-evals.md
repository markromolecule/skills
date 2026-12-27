---
title: "Unit Tests, Catalog Contract Tests, and Deterministic Skill Evals"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/001-public-skills-foundation"
base_commit: "1f565bf"
status: planned
commit: ""
created: "2026-12-27"
tags: [task, phase, testing, evals]
---

# Phase 03: Unit Tests, Catalog Contract Tests, and Deterministic Skill Evals

## Objective

- Implement standard `node:test` unit/contract test suites (`tests/`) and declarative deterministic skill evals (`evals/shut-up-shakespeare/`) with zero repo-level `scripts/` harness per [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md).

## Prerequisites

- Phase `02` completed and committed cleanly.
- Active branch must match `feat/001-public-skills-foundation` before editing files.

## Scope & Files

- **In Scope:**
  - `tests/catalog-contract.test.ts` — validates flat `skills/<name>/SKILL.md` layout (zero nested category dirs), required frontmatter (`name` matches folder slug, non-empty `description`, `tags`), `agents/openai.yaml` schema, zero broken relative markdown links across `skills/` and `README.md`, `README.md` catalog sync for every skill, `CHANGELOG.md` `[Unreleased]` presence, and `.gitignore` harness protection.
  - `tests/lint-copy.test.ts` — unit and edge-case tests for `skills/shut-up-shakespeare/scripts/lint-copy.mjs`: zero third-party import guard, em-dash & spaced en-dash detection, banned AI vocabulary word-boundary precision, markdown fenced-code ignoring, `CONTENT.md` allowlist handling, CLI flags (`--text`, `--file`, `--json`, invalid flags -> non-zero exit), and empty/clean input handling.
  - `evals/shut-up-shakespeare/eval.json` — declarative deterministic eval suite defining UI copy scenarios (hero/CTA, empty state, error dialog, onboarding tooltip, settings form, `CONTENT.md` scaffold, UI/UX layering contract) and expected pass/fail assertions.
  - `evals/shut-up-shakespeare/fixtures/` — paired bad "Shakespearean AI" copy fixtures vs plain fact-based rewrites + sample consumer `CONTENT.md`.
  - `evals/shut-up-shakespeare/eval.test.ts` — `node:test` runner loading `eval.json` and `fixtures/`, asserting every bad fixture triggers expected violation codes, every plain rewrite passes with zero errors, and `SKILL.md` / `references/` / `templates/CONTENT.md` satisfy all contract assertions.
  - `package.json` — wire `"test"` (`node --test tests/*.test.ts`) and `"eval"` (`node --test evals/**/*.test.ts`).
- **Out of Scope:**
  - Live LLM API calls or GitHub Actions workflow files (handled in Phase 04).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md).

## Tasks

- [ ] `03.1` — Write `tests/catalog-contract.test.ts` and `tests/lint-copy.test.ts` with strict TypeScript types (zero `any`, runtime-checked boundary parsing).
- [ ] `03.2` — Create `evals/shut-up-shakespeare/eval.json`, `evals/shut-up-shakespeare/fixtures/`, and `evals/shut-up-shakespeare/eval.test.ts`.
- [ ] `03.3` — Wire `pnpm test` and `pnpm eval` in `package.json` and verify all suites pass cleanly.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Catalog sync catches missing `README.md` skill entries; linter catches em-dashes, inflated vocabulary, and hype clichés without false-positives on substrings or code blocks; all eval fixtures pass deterministic expectations.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Node `--test` globbing differences between Node 22 and 24/26; verify exact glob/invocation compatibility across Node 22+ in `package.json`. Rollback: `git revert <phase-03-sha>`.
