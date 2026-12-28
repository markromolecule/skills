---
feature: generalize-shut-up-shakespeare
date: 2026-12-28
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Generalize `shut-up-shakespeare` Beyond UI Copy

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `skills/shut-up-shakespeare/SKILL.md` is tightly scoped to UI/UX microcopy and mandatory repo-root `CONTENT.md`, leaving LLM-generated Markdown docs and code comments unaddressed or coupled to UI-only scaffolding.
- **User Value:** Developers and agents use one concise, low-bloat skill to unslop LLM-generated text and produce clear, fact-based writing across UI copy, Markdown docs, and code comments.
- **Success Criteria:**
  - `SKILL.md` stays concise (target ≤ 75 lines) with a universal anti-slop core and on-demand surface routing.
  - Repo-root `CONTENT.md` is conditional (required/scaffolded for UI/product copy; read if present and never force-scaffolded for docs/comments).
  - `scripts/lint-copy.mjs` deterministically lints UI text, Markdown docs (including doc-slop filler), and code comments (zero-dep extraction) with `--max-words` support.
  - `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` pass with new Markdown and code-comment eval scenarios.

## 2. Actors, Ownership & Boundaries

| Actor / System         | Permissions / Authority                                             | Boundary Touched                                  |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------- |
| Coding / Writing Agent | Loads `SKILL.md` + needed reference on demand; runs `lint-copy.mjs` | `skills/shut-up-shakespeare/**`                   |
| Consumer Developer     | Installs via `npx skills@latest add`; optional `CONTENT.md` for UI  | Consumer UI, Markdown docs, source comments       |
| Repo CI & Eval Harness | Validates catalog contract, linter behavior, and skill self-linting | `tests/*.test.ts`, `evals/shut-up-shakespeare/**` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Refactor `skills/shut-up-shakespeare/SKILL.md` into a lean universal anti-slop core covering **3 surfaces**: UI microcopy, Markdown docs (READMEs, guides, specs, ADRs, changelogs), and code comments/docstrings (inline comments, JSDoc/TSDoc).
  - Preserve existing file paths (`references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, `scripts/lint-copy.mjs`, `templates/CONTENT.md`) for backward compatibility.
  - Expand `references/copy-rules-and-bans.md` concisely with doc-slop bans and compact per-surface rules (UI slot budgets, Markdown doc rules, code comment rules).
  - Extend `scripts/lint-copy.mjs` with high-signal doc/prose AI-slop bans, `--max-words <n>` (default `25`), and zero-dep code comment extraction (skipping string literals, inline code, URLs, JSDoc tags, and compiler/linter directives).
  - Update `agents/openai.yaml`, `README.md`, `tests/lint-copy.test.ts`, `tests/catalog-contract.test.ts`, and `evals/shut-up-shakespeare/`.
- **Non-Goals (Explicitly Excluded):**
  - Separate formal rulebooks for PR descriptions, commit messages, or CLI logs (universal core applies naturally without bloating the skill).
  - Adding `--mode` profile flags or splitting `shut-up-shakespeare` into multiple skills.
  - Changing visual UI/UX styling, layout, or `DESIGN.md` ownership rules.
  - Adding third-party runtime dependencies to `scripts/lint-copy.mjs`.

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                              | Expected Outcome                                                     | Failure / Recovery                                                      |
| ------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Markdown docs unslop     | Agent writes/audits README, guide, spec, ADR         | Scannable, direct prose; zero AI throat-clearing, hype, or em-dashes | `lint-copy.mjs --file <doc.md>` flags slop with exact line/col          |
| Code comments unslop     | Agent writes/audits `.ts`/`.js`/`.py`/`.go`/`.rs`    | Comments explain _why_/invariants; strings and directives untouched  | `lint-copy.mjs --file <src>` extracts comments only; flags comment slop |
| UI copy + visual skill   | Paired with `ui-ux` / `DESIGN.md`                    | `CONTENT.md` scaffolded/enforced; `DESIGN.md` tokens untouched       | `evals/shut-up-shakespeare/eval.test.ts` catches contract drift         |
| Branching at `plan` time | `HEAD` is merged `feat/001-public-skills-foundation` | `plan` branches fresh from `origin/master` (`8060497`), never nested | `plan` checks base ref before creating new `feat/002-*` branch          |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                                | State      | Fact & Consequence                                                                      |
| ------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------- |
| `skills/shut-up-shakespeare/SKILL.md:1-75`                          | `verified` | Currently 75 lines; UI-only scope and unconditional `CONTENT.md` in Step 1              |
| `skills/shut-up-shakespeare/references/copy-rules-and-bans.md:1-66` | `verified` | Holds punctuation bans, 30 inflated stems, UI cadence patterns, and UI slot budgets     |
| `skills/shut-up-shakespeare/references/ui-ux-layering.md:1-33`      | `verified` | Defines `DESIGN.md` vs `CONTENT.md` ownership split for visual UI skills                |
| `skills/shut-up-shakespeare/scripts/lint-copy.mjs:1-547`            | `verified` | Zero-dep Node CLI; masks `.md`/`.mdx`, lacks doc-slop bans, `--max-words`, comment scan |
| `evals/shut-up-shakespeare/eval.json:1-90`                          | `verified` | Covers 6 UI scenarios + contract substring assertions on `SKILL.md` / refs / template   |
| `tests/catalog-contract.test.ts:337-363`                            | `verified` | Self-lints `README.md`, `SKILL.md`, and `ui-ux-layering.md` via `lint-copy.mjs`         |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _1-line links only._
  - [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md) — Flat `skills/<name>/` catalog layout (`accepted`)
  - [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md) — Deterministic `node:test` evals & CI (`accepted`)
  - [`ADR-0003`](../../adr/ADR-0003-multi-surface-unslop-and-comment-linting.md) — Multi-surface anti-slop core, conditional `CONTENT.md`, and zero-dep comment extraction (`accepted`)

## 7. Open Unknowns & Blockers

_None — all blocking unknowns resolved and `ADR-0003` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-28`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0003`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
