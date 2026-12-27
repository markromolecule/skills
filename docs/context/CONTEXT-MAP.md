---
title: Context Map
type: context-map
updated: 2026-12-27
---

# Context Map

> **Token Budget:** Pointer index only (target ≤ 60 lines). Link to documents with 1-line summaries; never copy specs, ADRs, or source code here.

## Active Feature Contexts

| Feature                    | Status  | Context Brief                                                                                        | Task Plan                                                             | Task Branch                         | Owner Agent |
| -------------------------- | ------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------- | ----------- |
| `public-skills-foundation` | `ready` | [`public-skills-foundation-2026-12-27/CONTEXT.md`](./public-skills-foundation-2026-12-27/CONTEXT.md) | [`TASK.md`](../tasks/001-public-skills-foundation-2026-12-27/TASK.md) | `feat/001-public-skills-foundation` | `pm-agent`  |

## Architecture Decision Records (`docs/adr/`)

| ID         | Decision                                                       | Status     | ADR                                                                                                                           | Related Feature            |
| ---------- | -------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `ADR-0001` | Public skill distribution & flattened `skills/<name>/` catalog | `accepted` | [`ADR-0001-public-skill-distribution-and-catalog-layout.md`](../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md) | `public-skills-foundation` |
| `ADR-0002` | Deterministic workflow-native CI/CD & `node:test` skill evals  | `accepted` | [`ADR-0002-deterministic-workflow-native-ci-and-evals.md`](../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md)     | `public-skills-foundation` |

## Key Codebase Pointers

| Boundary / Module          | Path                          | Why It Matters                                                                                      |
| -------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| Public skills catalog      | `skills/<name>/`              | Flattened `npx skills@latest add`-installable skills (categories via tags & `README.md`)            |
| First skill                | `skills/shut-up-shakespeare/` | Plain-language UI copywriting layer skill (migrated from `skills/engineering/shut-up-shakespeare/`) |
| Evaluation suites          | `evals/`                      | Skill quality and regression evaluation suites (`evals/results/` gitignored)                        |
| CI/CD workflows            | `.github/workflows/`          | Validation, test, eval, and release workflows targeting `master`                                    |
| Personal harness submodule | `.context-factory/`           | Dev workflow harness submodule (must stay isolated from public skill installs)                      |
