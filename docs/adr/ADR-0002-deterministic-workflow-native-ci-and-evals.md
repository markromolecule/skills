---
id: ADR-0002
title: Deterministic Workflow-Native CI/CD and Skill Evals
date: 2026-12-27
status: accepted
owner: architect-agent
featureContext: ../context/public-skills-foundation-2026-12-27/CONTEXT.md
---

# ADR-0002: Deterministic Workflow-Native CI/CD and Skill Evals

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Public skills need reliable automated verification (schema integrity, README catalog sync, `npx skills` installability, copy-linter correctness, and skill behavior evals) plus repeatable releases without relying on ad-hoc manual scripts or paid LLM API secrets in CI.
- **Constraints:** GitHub Actions targeting `master`; `pnpm` + native `node:test` + TypeScript typecheck + Prettier toolchain; zero repo-level `scripts/` maintenance harness; zero external LLM API keys required for CI; tag-driven GitHub Releases (`vX.Y.Z`) with `CHANGELOG.md`.
- **Success Condition:** Every PR and push to `master` runs deterministic, reproducible CI jobs (`format`, `typecheck`, `unit-tests`, `skill-evals`, `npx-install-check`, `ci-gate`) and every `vX.Y.Z` tag runs full verification before publishing a GitHub Release.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                             | How It Works                                                                                                                                                                                                                                                   | Pros                                                                                                                                     | Cons / Risks                                                                                                                  | Best When                                                                                           |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **A. Workflow-native deterministic CI + `node:test` eval suites**                  | Dedicated GitHub Actions jobs invoke standard `pnpm` scripts (`format:check`, `typecheck`, `test`, `eval`, `npx skills` check); declarative JSON/Markdown fixtures live under `evals/` and are asserted by `node:test` suites with no repo `scripts/` harness. | 100% reproducible, zero API cost/secrets, clean parallel CI jobs, zero custom CLI harness to maintain, works offline locally via `pnpm`. | Does not run live LLM generation in CI (behavioral regressions are caught via fixture/rubric + linter + contract assertions). | Open-source skill repos prioritizing fast, free, zero-flake PR gates and contributor accessibility. |
| **B. Typed repo `scripts/` harness + two-tier deterministic & optional LLM evals** | Mirrors `.context-factory/scripts/` with custom validation CLIs plus a manual `workflow_dispatch` LLM judge job.                                                                                                                                               | Adds optional live LLM scoring on demand and reusable validation CLIs.                                                                   | Duplicates harness maintenance code (`scripts/`) and adds API secret/prompt-drift overhead.                                   | Large internal harnesses with dedicated infra maintainers and budgeted eval keys.                   |
| **C. Live LLM-as-judge evals blocking every PR**                                   | Runs live model completions against `evals/` prompts and scores them on every PR via GitHub secrets.                                                                                                                                                           | Directly tests real-time LLM instruction following on every commit.                                                                      | Non-deterministic flakes, broken external contributor fork PRs (no secrets), recurring token spend.                           | Proprietary repos with funded CI runners and no untrusted fork PRs.                                 |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Workflow-native deterministic CI + `node:test` eval suites**
- **Why:** Eliminates repo-level wrapper scripts and manual checklists by turning every invariant (skill frontmatter/schema, `agents/openai.yaml`, `README.md` catalog sync, relative links, `CONTENT.md` template, bundled copy-linter unit + adversarial copy evals, and live `npx skills` discovery) into first-class parallel GitHub Actions jobs backed by standard `node:test` suites. Keeps fork PRs green without secrets and pairs cleanly with tag-driven GitHub Releases (`vX.Y.Z`).
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Fast, deterministic PR gates; external contributors can run `pnpm test` and `pnpm eval` locally with zero secrets; automated release verification prevents broken tags or stale `README.md` catalogs.
- **Tradeoffs / Follow-ups:** Future live LLM evals remain opt-in outside the mandatory PR gate; repo adds root `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, Prettier config, `tests/`, `evals/shut-up-shakespeare/`, `CHANGELOG.md`, and `.github/workflows/{ci,release}.yml`.

## 5. Verification Criteria

- `pnpm format:check`, `pnpm typecheck`, `pnpm test`, and `pnpm eval` all pass locally and in `.github/workflows/ci.yml` on Node 22 and 24.
- `.github/workflows/ci.yml` enforces least-privilege `permissions: contents: read`, pinned actions, frozen lockfile installs, concurrency cancellation, `npx skills` discovery verification, and a required `ci-gate` job.
- `.github/workflows/release.yml` validates tag-to-version/CHANGELOG alignment and runs all CI checks before publishing the GitHub Release.
