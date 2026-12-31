---
title: Context Map
type: context-map
updated: 2026-12-31
---

# Context Map

> **Token Budget:** Pointer index only (target ≤ 60 lines). Link to documents with 1-line summaries; never copy specs, ADRs, or source code here.

## Active Feature Contexts

| Feature                         | Status  | Context Brief                                                         | Task Plan                                                                  | Task Branch                              | Owner Agent |
| ------------------------------- | ------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `stable-rules-and-craft-checks` | `ready` | [`CONTEXT.md`](./stable-rules-and-craft-checks-2026-12-31/CONTEXT.md) | [`TASK.md`](../tasks/007-stable-rules-and-craft-checks-2026-12-31/TASK.md) | `feat/007-stable-rules-and-craft-checks` | `pm-agent`  |

## Architecture Decision Records (`docs/adr/`)

| ID         | Decision                                                       | Status     | ADR                                                                                                                                           | Related Feature                  |
| ---------- | -------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ADR-0001` | Public skill distribution & flattened `skills/<name>/` catalog | `accepted` | [`ADR-0001-public-skill-distribution-and-catalog-layout.md`](../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md)                 | `public-skills-foundation`       |
| `ADR-0002` | Deterministic workflow-native CI/CD & `node:test` skill evals  | `accepted` | [`ADR-0002-deterministic-workflow-native-ci-and-evals.md`](../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md)                     | `public-skills-foundation`       |
| `ADR-0003` | Multi-surface anti-slop core & zero-dep code comment extractor | `accepted` | [`ADR-0003-multi-surface-unslop-and-comment-linting.md`](../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md)                         | `generalize-shut-up-shakespeare` |
| `ADR-0004` | Minimal 2-folder skill layout & strict self-linting            | `accepted` | [`ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md`](../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md) | `simplify-shut-up-shakespeare`   |
| `ADR-0005` | Strict 2-level `skills/<category>/<skill-name>/` catalog       | `accepted` | [`ADR-0005-categorized-two-level-skills-catalog.md`](../adr/ADR-0005-categorized-two-level-skills-catalog.md)                                 | `categorized-skills-layout`      |
| `ADR-0006` | Three-tier skill evals & mechanical anti-bloat budgets         | `accepted` | [`ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md`](../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md)               | `production-skill-quality`       |
| `ADR-0007` | Stable `R01`–`R28` rule IDs, severity split & `surfaces.md`    | `accepted` | [`ADR-0007-stable-rule-ids-and-surfaces-split.md`](../adr/ADR-0007-stable-rule-ids-and-surfaces-split.md)                                     | `stable-rules-and-craft-checks`  |

## Key Codebase Pointers

| Boundary / Module          | Path                                       | Why It Matters                                                                       |
| -------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------ |
| Public skills catalog      | `skills/<category>/<name>/`                | Categorized 2-level `npx skills@latest add`-installable catalog (`ADR-0005`)         |
| First skill                | `skills/productivity/shut-up-shakespeare/` | Plain-language anti-slop writing skill for UI copy, Markdown docs, and code comments |
| Evaluation suites          | `evals/`                                   | Skill quality and regression evaluation suites (`evals/results/` gitignored)         |
| CI/CD workflows            | `.github/workflows/`                       | Validation, test, eval, and release workflows targeting `master`                     |
| Personal harness submodule | `.context-factory/`                        | Dev workflow harness submodule (must stay isolated from public skill installs)       |
