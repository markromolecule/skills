---
title: "Public Skills Repo, shut-up-shakespeare Skill, and Deterministic CI/CD + Evals"
type: task
task_id: "001"
status: in-progress
created: "2026-12-27"
context_brief: "../../context/public-skills-foundation-2026-12-27/CONTEXT.md"
target_branch: "master"
task_branch: "feat/001-public-skills-foundation"
base_commit: "1f565bf"
tags: [task, skills, ci-cd, evals]
---

# 001: Public Skills Foundation & `shut-up-shakespeare`

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/public-skills-foundation-2026-12-27/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md), [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md)
- **Governing Rules & Principles:** [`naming-conventions.md`](../../../.context-factory/rules/global/naming-conventions.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../.context-factory/rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md), [`kiss.md`](../../../.context-factory/principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                               |
| ------------- | ----------------------------------- |
| Target Branch | `master`                            |
| Task Branch   | `feat/001-public-skills-foundation` |
| Base Commit   | `1f565bf`                           |

## 3. Phases

| Phase | File                                                                                   | Goal                                                                                                       | Depends On | Verification                                                                                          | Commit | Status    |
| ----- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------- | ------ | --------- |
| `01`  | [`01-repo-toolchain-and-hygiene.md`](./01-repo-toolchain-and-hygiene.md)               | Flatten `skills/`, configure `pnpm`/TS/Prettier, track `.gitignore`, scaffold `CHANGELOG.md`               | `—`        | `pnpm format:check && pnpm typecheck`                                                                 | `done` | `done`    |
| `02`  | [`02-shut-up-shakespeare-skill.md`](./02-shut-up-shakespeare-skill.md)                 | Author self-contained `shut-up-shakespeare` skill, `CONTENT.md` template, `.mjs` copy-linter & `README.md` | `01`       | `node skills/shut-up-shakespeare/scripts/lint-copy.mjs --help && pnpm format:check && pnpm typecheck` | `done` | `done`    |
| `03`  | [`03-tests-and-deterministic-evals.md`](./03-tests-and-deterministic-evals.md)         | Add `node:test` catalog/linter suites and deterministic `evals/shut-up-shakespeare/` fixtures & runner     | `02`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                                       | `—`    | `planned` |
| `04`  | [`04-github-actions-ci-cd-and-releases.md`](./04-github-actions-ci-cd-and-releases.md) | Wire GitHub Actions `ci.yml`, `release.yml`, live `npx skills` discovery check & workflow tests            | `03`       | `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval`                                       | `—`    | `planned` |

## 4. Risks & Blockers

- `npx skills@latest add . --list` behavior against a local repo with `.context-factory` submodule will be verified live in Phase 04 (isolated temporary copy without submodules if needed to mirror consumer GitHub clones).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/001-public-skills-foundation`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm eval`)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `master`
