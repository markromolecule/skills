---
title: "Categorized Two-Level Skills Catalog Layout"
type: task
task_id: "004"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-28"
context_brief: "../../context/categorized-skills-layout-2026-12-28/CONTEXT.md"
target_branch: "master"
task_branch: "refactor/004-categorized-skills-layout"
base_commit: "cee939d"
tags: [task]
---

# 004: Categorized Two-Level Skills Catalog Layout

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/categorized-skills-layout-2026-12-28/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`kiss.md`](../../../.context-factory/principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                    |
| ------------- | ---------------------------------------- |
| Target Branch | `master`                                 |
| Task Branch   | `refactor/004-categorized-skills-layout` |
| Base Commit   | `cee939d`                                |

## 3. Phases

| Phase | File                                                                                                     | Goal                                                                                 | Depends On | Verification                                                    | Commit      | Status    |
| ----- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------- | ----------- | --------- |
| `01`  | [`01-move-skill-and-update-catalog-contracts.md`](./01-move-skill-and-update-catalog-contracts.md)       | Move skill to `skills/productivity/shut-up-shakespeare/` and sync tests/evals/README | `—`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | _committed_ | `done`    |
| `02`  | [`02-update-ci-discovery-and-verify-npx-install.md`](./02-update-ci-discovery-and-verify-npx-install.md) | Update CI `npx-install-check` for `skills/*/*/SKILL.md` and verify live install      | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` | `—`         | `planned` |

## 4. Risks & Blockers

- Duplicate `<skill-name>` across two categories would collide under `npx skills --skill <name>`; Phase 01 adds a global uniqueness assertion in `tests/catalog-contract.test.ts`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`refactor/004-categorized-skills-layout`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
