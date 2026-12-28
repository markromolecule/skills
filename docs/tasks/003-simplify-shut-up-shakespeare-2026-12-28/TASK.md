---
title: "Declutter and Unslop skills/shut-up-shakespeare"
type: task
task_id: "003"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-28"
context_brief: "../../context/simplify-shut-up-shakespeare-2026-12-28/CONTEXT.md"
target_branch: "master"
task_branch: "refactor/003-simplify-shut-up-shakespeare"
base_commit: "c09c8ee"
tags: [task]
---

# 003: Declutter and Unslop `skills/shut-up-shakespeare/`

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/simplify-shut-up-shakespeare-2026-12-28/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md), [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md), [`kiss.md`](../../../.context-factory/principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                       |
| ------------- | ------------------------------------------- |
| Target Branch | `master`                                    |
| Task Branch   | `refactor/003-simplify-shut-up-shakespeare` |
| Base Commit   | `c09c8ee`                                   |

## 3. Phases

| Phase | File                                                                                       | Goal                                                                                | Depends On | Verification                                                    | Commit      | Status    |
| ----- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------- | ----------- | --------- |
| `01`  | [`01-refactor-linter-script.md`](./01-refactor-linter-script.md)                           | Refactor `scripts/lint-copy.mjs` (~1,036 → ~450 lines) with identical exports & CLI | `—`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | _committed_ | `done`    |
| `02`  | [`02-consolidate-and-unslop-skill-layout.md`](./02-consolidate-and-unslop-skill-layout.md) | Consolidate to 2-folder / 4-file layout, unslop all docs, and sync tests/evals/CI   | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | `—`         | `planned` |

## 4. Risks & Blockers

- Removing `templates/CONTENT.md` and `references/ui-ux-layering.md` changes internal paths asserted by `.github/workflows/ci.yml`, `evals/shut-up-shakespeare/eval.json`, and `tests/catalog-contract.test.ts`; Phase 02 updates all of them atomically so CI never breaks.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`refactor/003-simplify-shut-up-shakespeare`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
