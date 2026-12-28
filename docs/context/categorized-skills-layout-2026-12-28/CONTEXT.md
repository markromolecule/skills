---
feature: categorized-skills-layout
date: 2026-12-28
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Categorized `skills/<category>/<name>/` Catalog Layout

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `skills/shut-up-shakespeare/` sits flat at `skills/<name>/` (`ADR-0001`), making it harder to organize future skills by domain as the catalog grows.
- **User Value:** Future skills stay cleanly organized under `skills/<category>/<skill-name>/` (starting with `skills/productivity/shut-up-shakespeare/`), while consumers keep the exact same `npx skills@latest add markromolecule/skills` workflow.
- **Success Criteria:**
  - Strict 2-level layout (`skills/<category>/<skill-name>/SKILL.md`, active category folders only, globally unique skill names) enforced by `tests/catalog-contract.test.ts` and `.github/workflows/ci.yml`.
  - `shut-up-shakespeare` lives at `skills/productivity/shut-up-shakespeare/` with zero broken links or stale paths.
  - `npx skills@latest add <repo> --list` and `--skill shut-up-shakespeare` discover and install cleanly (flattening to `.claude/skills/shut-up-shakespeare/`), and `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` pass.

## 2. Actors, Ownership & Boundaries

| Actor / System         | Permissions / Authority                                         | Boundary Touched                                          |
| ---------------------- | --------------------------------------------------------------- | --------------------------------------------------------- |
| Catalog Maintainer     | Adds future skills under `skills/<category>/<skill-name>/`      | `skills/**`, `README.md`, `docs/adr/`                     |
| Consumer Developer     | Installs via `npx skills@latest add markromolecule/skills`      | `skills.sh` CLI discovery & flattened local install       |
| Repo CI & Test Harness | Enforces 2-level layout, unique names, evals, and `npx` install | `.github/workflows/ci.yml`, `tests/*.test.ts`, `evals/**` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Move `skills/shut-up-shakespeare/` to `skills/productivity/shut-up-shakespeare/` (active category folders only; zero empty placeholder dirs).
  - Update `tests/catalog-contract.test.ts` to enforce strict 2-level `skills/<category>/<skill-name>/SKILL.md`, kebab-case category/skill names, globally unique skill names across categories, non-empty categories, synced `README.md` links, and `--strict` self-linting.
  - Update `tests/lint-copy.test.ts`, `evals/shut-up-shakespeare/eval.json`, `.github/workflows/ci.yml` (`skills/*/*/SKILL.md` discovery), and `README.md` (Category column + updated links/CLI example).
  - Record `ADR-0005` superseding the flat-layout clause of `ADR-0001`.
- **Non-Goals (Explicitly Excluded):**
  - Pre-creating empty category placeholder folders (e.g., `.gitkeep`).
  - Changing `shut-up-shakespeare`'s internal 2-folder layout (`ADR-0004`) or `lint-copy.mjs` logic (`ADR-0003`).
  - Publishing an npm package (distribution stays GitHub + `npx skills@latest`).

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                      | Expected Outcome                                                                    | Failure / Recovery                                       |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `npx skills` discovery   | `npx skills@latest add <repo> --list`                        | Discovers every `skills/<cat>/<name>/SKILL.md`; zero `.context-factory` leaks       | CI `npx-install-check` fails on count/name mismatch      |
| `npx skills` install     | `npx skills@latest add <repo> --skill shut-up-shakespeare`   | Flattens install into `.claude/skills/shut-up-shakespeare/` with working linter CLI | CI verifies installed files and exit `0`/`1`             |
| Duplicate skill name     | Two categories accidentally define the same `<skill-name>`   | `tests/catalog-contract.test.ts` rejects duplicate skill names across categories    | Prevents silent `--skill <name>` install collision       |
| Branching at `plan` time | `HEAD` is merged `refactor/003-simplify-shut-up-shakespeare` | `plan` branches fresh from `origin/master` (`cee939d`), never nested                | Guard verifies base ref before creating `refactor/004-*` |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or probe)                                             | State      | Fact & Consequence                                                                            |
| ------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| Empirical `npx skills@latest` probe (`2026-12-28`)                        | `verified` | Recursively discovers `skills/<cat>/<name>/SKILL.md` and flattens install to `skills/<name>/` |
| `docs/adr/ADR-0001-public-skill-distribution-and-catalog-layout.md:24-31` | `verified` | Mandated flat `skills/<name>/`; `ADR-0005` supersedes only the flat-layout clause             |
| `tests/catalog-contract.test.ts:208-262,360-385`                          | `verified` | Enforces 1-level `skills/<name>/SKILL.md` and hardcodes `skills/shut-up-shakespeare`          |
| `tests/lint-copy.test.ts:15-21`                                           | `verified` | Hardcodes `skills/shut-up-shakespeare/scripts/lint-copy.mjs`                                  |
| `evals/shut-up-shakespeare/eval.json:5-6,83-109`                          | `verified` | Hardcodes `skills/shut-up-shakespeare/...` paths                                              |
| `.github/workflows/ci.yml:124-130`                                        | `verified` | Uses `find skills -mindepth 1 -maxdepth 1` and `for dir in skills/*/`                         |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _1-line links only._
  - [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md) — GitHub + `npx skills` distribution (`accepted`; flat-layout clause superseded by `ADR-0005`)
  - [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md) — Deterministic `node:test` evals & CI (`accepted`)
  - [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md) — Minimal 2-folder skill layout & strict self-lint (`accepted`)
  - [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md) — Strict 2-level `skills/<category>/<skill-name>/` catalog layout (`accepted`)

## 7. Open Unknowns & Blockers

_None — all blocking unknowns resolved and `ADR-0005` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-28`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0005`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
