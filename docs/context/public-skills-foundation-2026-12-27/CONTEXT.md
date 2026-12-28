---
feature: public-skills-foundation
date: 2026-12-27
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent, ui-ux-agent, devops-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Public Skills Repo, `shut-up-shakespeare`, and CI/CD + Evals

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Repository `markromolecule/skills` has only stubs (`README.md`, `shut-up-shakespeare/SKILL.md`), no `npx` install contract, no automated quality/evals pipeline, and no documentation for public consumers.
- **User Value:** Developers and AI agents can install public skills via `npx`, layer `shut-up-shakespeare` onto UI/UX design skills to enforce plain, fact-based UI copy with a project-level reference `.md` file, and trust published skills via automated CI/CD, tests, and evals.
- **Success Criteria:**
  - `npx skills@latest add markromolecule/skills` (and `--skill shut-up-shakespeare`) discovers only public `skills/<name>/` entries with zero `.context-factory` leakage.
  - `shut-up-shakespeare` enforces plain, fact-based UI copy via `SKILL.md`, `references/`, `templates/CONTENT.md`, `agents/openai.yaml`, and a zero-dependency `scripts/lint-copy.mjs` that passes 100% of unit and adversarial copy eval fixtures.
  - `.github/workflows/ci.yml` (`format`, `typecheck`, `unit-tests`, `skill-evals`, `npx-install-check`, `ci-gate`) and `.github/workflows/release.yml` (`vX.Y.Z` tag-driven GitHub Releases + `CHANGELOG.md` + `README.md` catalog sync) pass cleanly on `master` with zero external LLM API keys.

## 2. Actors, Ownership & Boundaries

| Actor / System                        | Permissions / Authority                                                                              | Boundary Touched                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Skill consumer (developer / AI agent) | Installs and runs public skills via `npx`; generates/edits project copy reference `.md`              | `skills/`, `README.md`, consumer repos             |
| Repo maintainer (`markromolecule`)    | Authors skills, updates evals, merges PRs, cuts releases                                             | `skills/`, `evals/`, `.github/workflows/`, `docs/` |
| CI/CD (GitHub Actions)                | Validates schemas/links/catalog, runs tests/evals and `npx` install check, publishes tagged releases | `.github/workflows/`, `tests/` (new), `evals/`     |

## 3. Scope & Non-Goals

- **In Scope:**
  - Public GitHub-backed skill catalog installable via `npx skills@latest add markromolecule/skills` (and `--skill shut-up-shakespeare`) with a flattened `skills/<name>/SKILL.md` layout (categories via frontmatter `tags` and `README.md`).
  - Public repo hygiene: keep `.gitignore`, `.prettierignore`, and personal harness files (`.agents`, `.claude`, `AGENTS.md`, `CLAUDE.md`, `evals/results/`) untracked on the public repo (using local `.git/info/exclude` + scoped Prettier globs) and target `master` as the default branch in CI.
  - `skills/shut-up-shakespeare/` skill (migrated from `skills/engineering/shut-up-shakespeare/`, removing empty category folders):
    - Strict plain-English floor (`SKILL.md` + modular `references/`): plain everyday words, zero em-dashes (or spaced en-dash substitutes), zero inflated/AI-cliché vocabulary, fact-grounded statements, UI slot word budgets, active voice.
    - Complete `agents/openai.yaml` metadata (`name`, `description`, `default_prompt`).
    - Bundled zero-dependency `scripts/lint-copy.mjs` copy-linter runnable via plain Node.js (no `npm install`) to flag em-dashes, banned AI fluff, hype clichés, and wordiness.
    - Bundled `templates/CONTENT.md` scaffolded at consumer repo root (grounded in existing repo facts first, quick interview only for missing facts).
    - Skill-agnostic UI/UX layering contract: visual skills own layout/tokens (reads `DESIGN.md` if present); `shut-up-shakespeare` owns all UI strings and runs a `Before | After | Why` audit pass.
  - Workflow-native deterministic CI/CD, tests, and evals (`pnpm` + `node:test` + TypeScript typecheck + Prettier, zero repo-level `scripts/` harness):
    - `.github/workflows/ci.yml` targeting `master` with parallel jobs (`format`, `typecheck`, `unit-tests`, `skill-evals`, `npx-install-check`, `ci-gate`).
    - Declarative deterministic eval fixtures & suites under `evals/shut-up-shakespeare/` + repo contract/catalog sync tests under `tests/`.
    - `.github/workflows/release.yml` for tag-driven GitHub Releases (`vX.Y.Z`) verifying `CHANGELOG.md`, `README.md` catalog sync, and full CI checks.
- **Non-Goals (Explicitly Excluded):**
  - Custom npm CLI wrapper package (standard `npx skills@latest add` is the sole install interface).
  - Live LLM-as-judge API calls or paid model secrets in CI, and repo-level maintenance `scripts/` wrappers.
  - Additional skills beyond `shut-up-shakespeare` in this initial milestone.
  - Migrating the default branch away from `master` or exposing `.context-factory/` harness skills to consumers.

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                                | Expected Outcome                                                                                        | Failure / Recovery                                             |
| ------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Public install via `npx` | User runs `npx` install command against `markromolecule/skills`        | Discovers and installs `shut-up-shakespeare` cleanly without harness files leaking                      | CI dry-run install check fails PR before merge                 |
| UI/UX copywriting layer  | Agent runs UI/UX design or copy task with `shut-up-shakespeare` active | Produces plain, fact-based UI copy (no em-dashes, no inflated vocabulary) aligned to project copy `.md` | Audit/rewrite step catches banned patterns; evals regress-test |
| PR / Release CI gate     | Maintainer opens PR or tags release                                    | Format, schema/link validation, tests, and eval checks run and gate merge/release                       | Failing job blocks merge/release with actionable diagnostics   |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                     | State        | Fact & Consequence                                                                                                 |
| --------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `skills/engineering/shut-up-shakespeare/SKILL.md:1-8`           | `verified`   | Stub only (`name: shut-up-shakespeare`, `description: A`); needs full spec and references                          |
| `skills/engineering/shut-up-shakespeare/agents/openai.yaml:1-4` | `verified`   | Stub metadata (`name` only, blank `description`/`default_prompt`)                                                  |
| `README.md:1`                                                   | `verified`   | Placeholder `-`; needs public catalog and `npx` install guide                                                      |
| `.gitignore:1-7`                                                | `verified`   | Ignores `.gitignore`, `.agents`, `.claude`, `AGENTS.md`, `CLAUDE.md`; `.gitignore` itself is untracked             |
| `.gitmodules:1-3`                                               | `verified`   | Tracks `.context-factory` submodule (`typescript-context-harness`); `HEAD` is on `master`                          |
| `.github/workflows/` & `evals/results/`                         | `verified`   | Both directories exist but are completely empty                                                                    |
| `.context-factory/skills/engineering/ui-ux/SKILL.md:1-64`       | `verified`   | Author's existing `ui-ux` skill uses repo-root `DESIGN.md` + grill pattern (useful layering model)                 |
| `package.json`, `tests/*`, `evals/*`, `CHANGELOG.md`            | `assumption` | Proposed new files for `pnpm` + `node:test` suites, declarative evals, and releases (zero repo `scripts/` harness) |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md) — Flat `skills/<name>/` public catalog via `npx skills@latest add` + self-contained skill contract (`accepted`)
  - [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md) — Deterministic workflow-native GitHub Actions CI/CD, `node:test` evals, and tag-driven releases (`accepted`)

## 7. Open Unknowns & Blockers

_None — all grilling branches resolved, ADRs accepted, and Ready Gate confirmed (`2026-12-27`)._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-27`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
