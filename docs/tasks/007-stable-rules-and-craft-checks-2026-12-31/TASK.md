---
title: "Stable Rule IDs, Expanded AI-Tell Linting, and Craft Checks"
type: task
task_id: "007"
status: in-progress
created: "2026-12-31"
context_brief: "../../context/stable-rules-and-craft-checks-2026-12-31/CONTEXT.md"
target_branch: "master"
task_branch: "feat/007-stable-rules-and-craft-checks"
base_commit: "ba4a3d7"
approved_plan_hash: "2210015c3f64f40828befcd1dff91c948067c061c65e89de9b4b9a33f8d7617c"
approved_at: "2026-12-31"
approved_by: "joseph"
tags: [task]
---

# 007: Stable Rule IDs, Expanded AI-Tell Linting, and Craft Checks

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs; never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/stable-rules-and-craft-checks-2026-12-31/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`ADR-0007`](../../adr/ADR-0007-stable-rule-ids-and-surfaces-split.md)
- **Governing Rules & Principles:** [`plain-writing.md`](../../../.context-factory/rules/global/plain-writing.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                    |
| ------------- | ---------------------------------------- |
| Target Branch | `master`                                 |
| Task Branch   | `feat/007-stable-rules-and-craft-checks` |
| Base Commit   | `ba4a3d7`                                |

## 3. Phases

| Phase | File                                                                                   | Goal                                                                                            | Depends On | Verification                                                                               | Commit    | Status    |
| ----- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------ | --------- | --------- |
| `01`  | [`01-stable-rule-ids-and-linter-checks.md`](./01-stable-rule-ids-and-linter-checks.md) | Add `ruleId` (`R01`–`R12`), expanded AI-tell errors/warnings, types, and unit/CLI tests         | `-`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                            | `15894c8` | `done`    |
| `02`  | [`02-rule-ids-surfaces-and-skill-docs.md`](./02-rule-ids-surfaces-and-skill-docs.md)   | Split `references/surfaces.md`, rewrite `references/rules.md` (`R01`–`R28`), upgrade `SKILL.md` | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                            | `-`       | `done`    |
| `03`  | [`03-evals-fixtures-and-contract-sync.md`](./03-evals-fixtures-and-contract-sync.md)   | Add AI-tells Tier-1 fixtures, `surfaces.md` contracts, and Tier-3 behavioral eval case          | `02`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run` | `-`       | `planned` |

## 4. Risks & Blockers

- Adding `crucial` to `INFLATED_VOCABULARY` intersects an existing `no-ai-cadence` doc-slop test (`tests/lint-copy.test.ts:243`); update that test cleanly in Phase 01 without weakening assertions.
- Decorative emoji matching must exclude `©`, `®`, `™`, `℠`, `✓`, `✔`, `✗`, `✘`, `×`; `SKILL.md` (`<= 80`) and all `references/*.md` (`<= 120`) must stay under caps and pass `--strict` `0/0`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/007-stable-rules-and-craft-checks`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
