---
feature: simplify-shut-up-shakespeare
date: 2026-12-28
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Declutter & Unslop `skills/shut-up-shakespeare/`

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `skills/shut-up-shakespeare/` is crowded across 4 subdirectories and 6 files (`1,286` lines), duplicates rules across `SKILL.md`, `ui-ux-layering.md`, `copy-rules-and-bans.md`, and `templates/CONTENT.md`, contains wordy/meta phrasing that breaks its own spirit, and fails its own linter on `copy-rules-and-bans.md:37`.
- **User Value:** A lean, uncluttered 2-folder skill (`SKILL.md`, `references/rules.md`, `references/content-template.md`, `scripts/lint-copy.mjs`) where every file is short, direct, and strictly obeys `shut-up-shakespeare`'s own guardrails without losing functionality.
- **Success Criteria:**
  - `skills/shut-up-shakespeare/` uses the confirmed 2-folder, 4-file layout (`agents/openai.yaml`, `references/ui-ux-layering.md`, `references/copy-rules-and-bans.md`, `templates/CONTENT.md` removed/consolidated).
  - `scripts/lint-copy.mjs` refactored (~1,036 → ~450 lines) with zero third-party deps and identical CLI flags, exit codes, and exports.
  - Every `.md` and `.mjs` file inside `skills/shut-up-shakespeare/` plus `README.md` passes `lint-copy.mjs --strict` (`0` errors, `0` warnings).
  - `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` and CI `npx-install-check` pass cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System         | Permissions / Authority                                 | Boundary Touched                                          |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| Coding / Writing Agent | Loads lean `SKILL.md` + on-demand refs; runs CLI linter | `skills/shut-up-shakespeare/**`                           |
| Consumer Developer     | Installs via `npx skills@latest add`; runs Node CLI     | Consumer repos + `README.md`                              |
| Repo CI & Eval Harness | Verifies layout, strict self-lint, unit tests, evals    | `.github/workflows/ci.yml`, `tests/*.test.ts`, `evals/**` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Consolidate `skills/shut-up-shakespeare/` to 4 files: `SKILL.md` (~45 lines), `references/rules.md` (merges bans, surface rules, and UI/UX layering), `references/content-template.md` (lean `CONTENT.md` starter), and `scripts/lint-copy.mjs`.
  - Remove `skills/shut-up-shakespeare/agents/openai.yaml`, `references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, and `templates/CONTENT.md`.
  - Unslop and tighten prose across all remaining skill files and `README.md` (cut antithesis openers, repeated pointers, corporate jargon, and long sentences).
  - Refactor `scripts/lint-copy.mjs` (~1,036 → ~450 lines) by compressing verb-stem expansion and extracting shared scan/match helpers while preserving all exports and CLI behavior.
  - Sync `tests/catalog-contract.test.ts` (strict self-lint on every file in `skills/shut-up-shakespeare/` + `README.md`), `evals/shut-up-shakespeare/eval.json`, and `.github/workflows/ci.yml`.
- **Non-Goals (Explicitly Excluded):**
  - Changing the top-level flat `skills/<name>/` catalog structure (`ADR-0001`).
  - Dropping UI copy, Markdown docs, code comments, `CONTENT.md` allowlist/bans, or any CLI flag in `scripts/lint-copy.mjs`.
  - Adding third-party runtime dependencies to `scripts/lint-copy.mjs`.

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                    | Expected Outcome                                                                       | Failure / Recovery                                                |
| ------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Strict self-lint audit   | `tests/catalog-contract.test.ts` runs `--strict`           | Every `.md`/`.mjs` file in `skills/shut-up-shakespeare/` and `README.md` exits `0/0`   | Any unbackticked banned word, slop phrase, or >25-word line fails |
| Refactored linter parity | `pnpm test && pnpm eval`                                   | All 22+ unit tests and 10 eval checks pass with identical exports & exit codes         | Regression fails unit/eval assertions immediately                 |
| Consumer `npx` install   | `.github/workflows/ci.yml` `npx-install-check`             | Installs `SKILL.md`, `references/{rules,content-template}.md`, `scripts/lint-copy.mjs` | CI validates exact paths and CLI exit codes `0` / `1`             |
| Branching at `plan` time | `HEAD` is merged `feat/002-generalize-shut-up-shakespeare` | `plan` branches fresh from `origin/master` (`c09c8ee`), never nested                   | Guard checks base ref before creating `refactor/003-*` branch     |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                              | State      | Fact & Consequence                                                                             |
| ----------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `skills/shut-up-shakespeare/SKILL.md:1-65`                        | `verified` | Uses `"not X, Y"` antithesis opener (line 9), repeats `CONTENT.md`/`DESIGN.md`/rules 3–4 times |
| `skills/shut-up-shakespeare/references/copy-rules-and-bans.md:37` | `verified` | Fails `lint-copy.mjs --strict` (`"Harness"` unbackticked); 86 lines with verbose headings      |
| `skills/shut-up-shakespeare/references/ui-ux-layering.md:1-33`    | `verified` | Duplicates `CONTENT.md` + linter steps from `SKILL.md`; only ~5 unique layering rules          |
| `skills/shut-up-shakespeare/templates/CONTENT.md:1-62`            | `verified` | Duplicates 7 UI slot budgets from `copy-rules-and-bans.md`                                     |
| `skills/shut-up-shakespeare/agents/openai.yaml:1-4`               | `verified` | Whole `agents/` dir for 4 lines; already optional in `tests/catalog-contract.test.ts:231`      |
| `skills/shut-up-shakespeare/scripts/lint-copy.mjs:1-1036`         | `verified` | 1,036 lines; duplicated string/regex loops and manually expanded 90-line verb inflection table |
| `.github/workflows/ci.yml:151-156`                                | `verified` | Checks `SKILL.md`, `templates/CONTENT.md`, and `scripts/lint-copy.mjs` during `npx` install    |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _1-line links only._
  - [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md) — Flat `skills/<name>/` catalog layout (`accepted`)
  - [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md) — Deterministic `node:test` evals & CI (`accepted`)
  - [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md) — Multi-surface anti-slop core & comment extractor (`accepted`)
  - [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md) — Minimal 2-folder skill layout, refactored linter, and `--strict` self-lint (`accepted`)

## 7. Open Unknowns & Blockers

_None — all blocking unknowns resolved and `ADR-0004` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-28`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0004`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
