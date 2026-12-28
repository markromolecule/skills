---
title: "Generalize shut-up-shakespeare Beyond UI Copy"
type: task
task_id: "002"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-28"
context_brief: "../../context/generalize-shut-up-shakespeare-2026-12-28/CONTEXT.md"
target_branch: "master"
task_branch: "feat/002-generalize-shut-up-shakespeare"
base_commit: "8060497"
tags: [task]
---

# 002: Generalize `shut-up-shakespeare` Beyond UI Copy

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/generalize-shut-up-shakespeare-2026-12-28/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../.context-factory/rules/typescript/common/module-and-imports.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                     |
| ------------- | ----------------------------------------- |
| Target Branch | `master`                                  |
| Task Branch   | `feat/002-generalize-shut-up-shakespeare` |
| Base Commit   | `8060497`                                 |

## 3. Phases

| Phase | File                                                                                               | Goal                                                                      | Depends On | Verification                                                    | Commit      | Status    |
| ----- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------- | ----------- | --------- |
| `01`  | [`01-linter-doc-slop-and-comment-extraction.md`](./01-linter-doc-slop-and-comment-extraction.md)   | Add doc-slop rules, `--max-words`, and zero-dep code comment extraction   | `—`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | `90a62b6`   | `done`    |
| `02`  | [`02-generalized-skill-docs-and-metadata.md`](./02-generalized-skill-docs-and-metadata.md)         | Refactor `SKILL.md`, rules reference, `openai.yaml`, and `README.md`      | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | _committed_ | `done`    |
| `03`  | [`03-multi-surface-evals-and-contract-checks.md`](./03-multi-surface-evals-and-contract-checks.md) | Add Markdown doc & code-comment eval fixtures and linter self-lint checks | `02`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | `—`         | `planned` |

## 4. Risks & Blockers

- Comment extraction must avoid false positives on URLs (`https://...`), string/template literals containing `//` or `#`, JSDoc tags, and compiler/linter pragmas (`@ts-*`, `eslint-*`, `noqa`, `nolint`, shebangs).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/002-generalize-shut-up-shakespeare`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
