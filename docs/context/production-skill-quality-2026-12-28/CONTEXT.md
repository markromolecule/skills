---
feature: production-skill-quality
date: 2026-12-28
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Production-Grade Skill Quality, Evals & Catalog Scalability

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `shut-up-shakespeare` lacks explicit trigger/non-trigger frontmatter clauses, contrasting `Bad → Good` examples, a semantic Pass-2 deletion/fact check, Tier-2/Tier-3 behavioral eval assets, and mechanical anti-bloat / multi-skill scaling guards in tests and CI.
- **User Value:** Higher trigger reliability, genuinely unslopped LLM outputs (catching semantic fluff regex cannot), enforced anti-bloat limits, repeatable local with-vs-without-skill LLM benchmarks, and frictionless scaling as new skills are added.
- **Success Criteria:**
  - `SKILL.md` (≤ 80 lines) includes trigger-first `description`, 3 `Bad → Good` pairs, Pass-2 Deletion/Fact check, and run-not-read script note; passes `--strict` self-lint `0/0`.
  - `scripts/lint-copy.mjs` detects high-confidence semantic tells as errors (comment narration openers + weak filler phrases) and `in order to` as a warning, backed by unit tests.
  - `tests/catalog-contract.test.ts` and `.github/workflows/ci.yml` enforce `SKILL.md <= 80` / `references/*.md <= 120` line budgets and generic multi-skill discovery without hardcoded single-skill assumptions.
  - `evals/shut-up-shakespeare/prompts.json` + `evals/run-behavioral.ts` (`pnpm eval:llm`) provide Tier-2 deterministic trigger/schema checks in CI and opt-in zero-dep local OpenAI-compatible Tier-3 benchmarks (reports in `evals/results/`).

## 2. Actors, Ownership & Boundaries

| Actor / System         | Permissions / Authority                                           | Boundary Touched                                                    |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| Coding / Writing Agent | Routes via `SKILL.md` triggers; executes `lint-copy.mjs` CLI      | `skills/productivity/shut-up-shakespeare/**`                        |
| Catalog Maintainer     | Adds future skills & runs `pnpm eval:llm` locally before releases | `skills/**`, `evals/**`, `tests/**`, `.github/workflows/ci.yml`     |
| Repo CI Harness        | Enforces size caps, multi-skill discovery, T1+T2 evals, `npx`     | `.github/workflows/ci.yml`, `tests/*.test.ts`, `evals/**/*.test.ts` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Upgrade `skills/productivity/shut-up-shakespeare/SKILL.md` (~55 lines, ≤ 80 cap): explicit `Use when / Do not use` triggers in `description`, 3 contrasting `Bad → Good` pairs (UI, doc, comment), Pass-2 Deletion/Fact check, and "run, do not read" note for `scripts/lint-copy.mjs`.
  - Extend `scripts/lint-copy.mjs` and `references/rules.md` (≤ 120 lines): high-confidence semantic error tells (comment-only narration `// Here we...`, `// This function/method/class...`; weak filler `allows you to easily`, `designed to help you`, `ensures that your`) + soft warning (`in order to`), plus unit tests in `tests/lint-copy.test.ts`.
  - Enforce mechanical anti-bloat caps (`SKILL.md <= 80`, `references/*.md <= 120`, `description <= 1024` chars) and generic multi-skill discovery in `tests/catalog-contract.test.ts` and `.github/workflows/ci.yml`.
  - Add Tier-2 `evals/shut-up-shakespeare/prompts.json` (positive/negative trigger prompts + behavioral test prompts with rubric rules) validated deterministically in `evals/shut-up-shakespeare/eval.test.ts`, plus zero-dep `evals/run-behavioral.ts` (`pnpm eval:llm`) using native `fetch` against OpenAI-compatible `/chat/completions` (`EVAL_API_URL`, `EVAL_API_KEY`, `EVAL_MODEL`, `--dry-run`, output to gitignored `evals/results/`).
  - Document `pnpm eval:llm` in `README.md` (passing `--strict` self-lint).
- **Non-Goals (Explicitly Excluded):**
  - Decoupling `.context-factory` submodule from `.gitmodules`.
  - Cutting `v0.1.0` release tag in this PR (remains `[Unreleased]`; cut separately via `/ship release v0.1.0`).
  - Paid/non-deterministic LLM calls inside PR CI (`ADR-0002`) or adding third-party SDK dependencies.

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                   | Expected Outcome                                                                 | Failure / Recovery                                        |
| ------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Semantic slop detection  | Comment `// Here we parse...` or `"allows you to easily"` | `lint-copy.mjs` flags error; `"in order to"` emits warning (error w/ `--strict`) | Zero false positives on clean prose or non-comment code   |
| Anti-bloat enforcement   | Skill doc exceeds `SKILL.md <= 80` or `references <= 120` | `tests/catalog-contract.test.ts` fails immediately with exact line count         | Author trims or splits content cleanly                    |
| Multi-skill CI install   | Skill #2 added under `skills/<category>/<name>/`          | `ci.yml` installs & checks every discovered skill without editing `ci.yml`       | Generic loop catches missing `SKILL.md` or broken scripts |
| Local Tier-3 LLM eval    | Maintainer runs `pnpm eval:llm` (or `--dry-run`)          | Benchmarks baseline vs with-skill, grades via `lint-copy.mjs --strict`+rubric    | Missing `EVAL_API_KEY` exits `2` with clear env-var help  |
| Branching at `plan` time | `HEAD` is merged `refactor/004-categorized-skills-layout` | `plan` branches fresh from `origin/master` (`ada1f7f`), never nested             | Guard verifies base ref before creating `feat/005-*`      |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                                   | State      | Fact & Consequence                                                                           |
| ---------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------- |
| `skills/productivity/shut-up-shakespeare/SKILL.md:1-40`                | `verified` | Lean 40 lines; `description` lacks `Use when / Do not use`; no `Bad → Good` pairs or Pass 2  |
| `skills/productivity/shut-up-shakespeare/references/rules.md:1-92`     | `verified` | 92 lines (fits comfortably under `<= 120` cap with room for semantic filler entries)         |
| `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs:76-150` | `verified` | Zero-dep CLI; lacks comment-only narration checks and weak filler / `in order to` warning    |
| `evals/shut-up-shakespeare/eval.test.ts:1-251`                         | `verified` | Deterministic Tier-1 suite; ready to host Tier-2 prompt/trigger & Tier-3 scorer unit checks  |
| `tests/catalog-contract.test.ts:404-431`                               | `verified` | Hardcodes `productivity/shut-up-shakespeare`; lacks line-count budgets and generic self-lint |
| `.github/workflows/ci.yml:143-159`                                     | `verified` | Hardcodes `shut-up-shakespeare` install assertions; needs generic multi-skill verification   |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _1-line links only._
  - [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md) — Deterministic PR CI & `node:test` evals (`accepted`)
  - [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md) — Minimal 2-folder skill layout & strict self-lint (`accepted`)
  - [`ADR-0005`](../../adr/ADR-0005-categorized-two-level-skills-catalog.md) — Strict 2-level `skills/<category>/<skill-name>/` catalog (`accepted`)
  - [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md) — Three-tier evals (T1+T2 CI, zero-dep T3 local runner) & anti-bloat budgets (`accepted`)

## 7. Open Unknowns & Blockers

_None — all blocking unknowns resolved and `ADR-0006` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-28`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0006`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
