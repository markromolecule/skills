---
title: "Linter Doc-Slop Rules, --max-words, and Zero-Dep Code Comment Extraction"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/002-generalize-shut-up-shakespeare"
base_commit: "8060497"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 01: Linter Doc-Slop Rules, `--max-words`, and Zero-Dep Code Comment Extraction

## Objective

- Extend `skills/shut-up-shakespeare/scripts/lint-copy.mjs` with high-signal doc/prose AI-slop bans, `--max-words <n>` CLI flag, and zero-dependency comment extraction for common source files, backed by unit tests in `tests/lint-copy.test.ts`.

## Prerequisites

- None (`ADR-0003` accepted).
- Active branch must match `feat/002-generalize-shut-up-shakespeare` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/shut-up-shakespeare/scripts/lint-copy.mjs` — doc/prose slop patterns, `--max-words` CLI flag + validation, zero-dep C-style & hash comment extractor with exact line/column preservation, masking of string literals/URLs/inline code/JSDoc tags/pragmas.
  - `tests/lint-copy.test.ts` — unit & CLI tests covering doc-slop patterns, `--max-words`, comment extraction across JS/TS/Go/Rust/CSS/Python/Shell/YAML, false-positive guards, and invalid CLI flag handling.
- **Out of Scope:**
  - `skills/shut-up-shakespeare/SKILL.md`, `references/`, `README.md`, and `evals/shut-up-shakespeare/` (Phases 02–03).
- **Applicable Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md).

## Tasks

- [ ] `01.1` — Add high-signal doc/prose AI-slop patterns (e.g., `"it is worth noting"`, `"it's important to note"`, `"in this section, we will"`, `"let's dive into"`, `"let's explore"`, `"in conclusion"`, `"serves as a"`, `"comprehensive guide"`, `"plays a crucial role"`) to `AI_CADENCE_PATTERNS` without breaking existing clean files.
- [ ] `01.2` — Add `extractCodeComments(input, style)` zero-dep lexer supporting C-style (`//`, `/* */` for `.ts/.tsx/.mts/.cts/.js/.jsx/.mjs/.cjs/.go/.rs/.css/.scss/.java/.c/.cpp/.h/.swift/.kt`) and hash (`#` for `.py/.sh/.bash/.zsh/.rb/.yml/.yaml/.toml`) comments while preserving exact line/column indices via space masking, skipping quoted/template strings, inline code, URLs, JSDoc tags, and compiler/linter directives.
- [ ] `01.3` — Add `--max-words <n>` CLI option (positive integer validation, exit `2` on invalid values) and auto-detect comment mode by file extension in `runCli` (plus `codeCommentStyle` option in `lintCopy`).
- [ ] `01.4` — Add unit and CLI tests in `tests/lint-copy.test.ts` covering comment extraction, false-positive immunity (strings, URLs, pragmas, JSDoc tags), doc-slop patterns, and `--max-words`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`
- **Test Cases:** Valid/invalid `--max-words`, C-style line/block/JSDoc comments, Python/YAML `#` comments, strings containing `//` or `https://`, compiler pragmas (`@ts-expect-error`, `eslint-disable`, `noqa`, `nolint`, shebangs), doc-slop triggers, and zero non-`node:*` imports.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Regex-based comment stripping breaks on strings containing `//`; mitigate using a character-level state scanner. Rollback via `git revert` of Phase 01 commit.
