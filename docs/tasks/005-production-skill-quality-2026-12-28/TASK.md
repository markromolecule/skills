---
title: "Production-Grade Skill Quality, Evals & Catalog Scalability"
type: task
task_id: "005"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-28"
context_brief: "../../context/production-skill-quality-2026-12-28/CONTEXT.md"
target_branch: "master"
task_branch: "feat/005-production-skill-quality"
base_commit: "ada1f7f"
tags: [task]
---

# 005: Production-Grade Skill Quality, Evals & Catalog Scalability

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/production-skill-quality-2026-12-28/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                               |
| ------------- | ----------------------------------- |
| Target Branch | `master`                            |
| Task Branch   | `feat/005-production-skill-quality` |
| Base Commit   | `ada1f7f`                           |

## 3. Phases

| Phase | File                                                                                                     | Goal                                                                                             | Depends On | Verification                                                                               | Commit      | Status    |
| ----- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------ | ----------- | --------- |
| `01`  | [`01-semantic-linter-rules-and-skill-upgrade.md`](./01-semantic-linter-rules-and-skill-upgrade.md)       | Add semantic slop linter rules, upgrade `SKILL.md` (triggers, examples, Pass 2), sync `rules.md` | `—`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                            | `ff9b608`   | `done`    |
| `02`  | [`02-anti-bloat-caps-and-generic-multi-skill-ci.md`](./02-anti-bloat-caps-and-generic-multi-skill-ci.md) | Enforce `SKILL.md`/`references/` line caps & generic multi-skill discovery in tests and `ci.yml` | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` + local `npx` check        | _committed_ | `done`    |
| `03`  | [`03-tier2-triggers-and-tier3-behavioral-evals.md`](./03-tier2-triggers-and-tier3-behavioral-evals.md)   | Add Tier-2 `prompts.json` trigger/rubric tests, zero-dep Tier-3 `evals/run-behavioral.ts`, docs  | `02`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run` | `—`         | `planned` |

## 4. Risks & Blockers

- New semantic rules in `lint-copy.mjs` (especially `in order to` warning and comment-only narration checks) must stay false-positive-free across all existing clean skill files (`--strict` self-lint `0/0`).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/005-production-skill-quality`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
