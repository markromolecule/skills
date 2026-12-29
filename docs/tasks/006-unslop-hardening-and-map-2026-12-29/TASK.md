---
title: "Hype Linter Hardening, Trigger Polish, Self-Review & UNSLOP-MAP.md"
type: task
task_id: "006"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-29"
context_brief: "../../context/unslop-hardening-and-map-2026-12-29/CONTEXT.md"
target_branch: "master"
task_branch: "feat/006-unslop-hardening-and-map"
base_commit: "2333b27"
tags: [task]
---

# 006: Hype Linter Hardening, Trigger Polish, Self-Review & `UNSLOP-MAP.md`

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/unslop-hardening-and-map-2026-12-29/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md), [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`kiss.md`](../../../.context-factory/principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                               |
| ------------- | ----------------------------------- |
| Target Branch | `master`                            |
| Task Branch   | `feat/006-unslop-hardening-and-map` |
| Base Commit   | `2333b27`                           |

## 3. Phases

| Phase | File                                                                                       | Goal                                                                                       | Depends On | Verification                                                                               | Commit | Status    |
| ----- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------ | ------ | --------- |
| `01`  | [`01-hype-linter-patterns-and-tests.md`](./01-hype-linter-patterns-and-tests.md)           | Add `not only ... but also` & hype words (`powerful`, `world-class`, siblings) + tests     | `—`        | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                            | `—`    | `done`    |
| `02`  | [`02-triggers-self-review-and-unslop-map.md`](./02-triggers-self-review-and-unslop-map.md) | Polish triggers, add Pass-2 pstack checks, add `unslop-map-template.md`, sync evals & docs | `01`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run` | `—`    | `planned` |

## 4. Risks & Blockers

- Adding `powerful` and hype words must keep all existing catalog files (`SKILL.md`, `rules.md`, `content-template.md`, `unslop-map-template.md`, `README.md`, `lint-copy.mjs`) passing `--strict` self-lint `0/0` and stay under `SKILL.md <= 80` / `references/*.md <= 120` line budgets.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/006-unslop-hardening-and-map`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests, evals)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
