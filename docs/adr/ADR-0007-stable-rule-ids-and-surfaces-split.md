---
id: ADR-0007
title: Stable Rule IDs, High-Precision Severity Split, and Surfaces Reference
date: 2026-12-31
status: accepted
owner: architect-agent
featureContext: ../context/stable-rules-and-craft-checks-2026-12-31/CONTEXT.md
---

# ADR-0007: Stable Rule IDs, High-Precision Severity Split, and Surfaces Reference

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification; link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Expanding `shut-up-shakespeare` with 10 more AI vocabulary words, 3 corporate metaphors, copula/antithesis patterns, decorative emoji/chatbot/quote/trailing-`-ing` checks, and 11 non-regex craft rules pushes `references/rules.md` (`101/120` lines) over `ADR-0006` caps and risks regex false positives on technical nouns (`surface`, `vector`, `primitive`).
- **Constraints:** Preserve auto-triggering (`Use when / Do not use`) and Tier-2 evals (`ADR-0006`); preserve 2-folder layout (`references/` + `scripts/`, `ADR-0004`); keep `SKILL.md <= 80` lines and `references/*.md <= 120` lines; zero third-party deps in `scripts/lint-copy.mjs`; `--strict` self-lint `0/0`.
- **Success Condition:** Stable, never-renumbered rule IDs (`R01`–`R28`) link `references/rules.md`, `lint-copy.mjs` JSON/CLI output, and Pass-2 edit tables cleanly with zero regressions on existing clean fixtures or technical docs.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                                                          | How It Works                                                                                                                                                                                          | Pros                                                                                                       | Cons / Risks                                                                            | Best When                                                                       |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **A. Stable `R01`–`R28` IDs + `references/surfaces.md` + high-precision split** | Assign never-renumbered `R01`–`R28` IDs across `rules.md` & `lint-copy.mjs` (`ruleId`); split surface guides into `references/surfaces.md`; deterministic = errors, style = warnings, craft = Pass 2. | Citable across skills/reviews/linter; keeps every ref `< 110` lines; avoids false positives on tech terms. | Adds one file inside `references/` and an additive `ruleId` field on `CopyLintFinding`. | Production multi-surface skills balancing strictness, low noise, and low bloat. |
| **B. Stable IDs inside a single compressed `references/rules.md`**              | Keep surface rules inside `references/rules.md` and compress tables/wording aggressively to stay `<= 120` lines.                                                                                      | Zero new files in `references/`.                                                                           | Tight line headroom (`~118/120`); mixes universal writing rules with UI slot budgets.   | Single-surface skills without per-surface copy budgets.                         |
| **C. No rule IDs; append new patterns directly**                                | Append new words/patterns to `lint-copy.mjs` and `references/rules.md` without stable IDs or splitting references.                                                                                    | Minimal diff and no finding schema change.                                                                 | Loses citable rule IDs for cross-skill references and crowds `rules.md` near the cap.   | Quick hotfixes without cross-skill citation requirements.                       |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Stable `R01`–`R28` IDs + `references/surfaces.md` + high-precision split** (user-confirmed `2026-12-31`).
- **Why:** Stable rule IDs (`R01`–`R08` Pass-1 errors, `R09`–`R12` Pass-1 warnings, `R13`–`R28` Pass-2 craft rules; removed rules leave gaps) make linter findings, Pass-2 edit tables, and cross-skill citations unambiguous forever. Extracting surface budgets/layering into `references/surfaces.md` stays within `ADR-0004`'s 2-folder layout (`references/` + `scripts/`) while preserving generous headroom under `ADR-0006`'s `120`-line reference cap. Separating hard errors from `--strict` warnings (`R09` curly quotes, `R11` trailing `-ing`) and Pass-2 craft checks (`R13`–`R28`, including ambiguous nouns like `vector`/`surface`) keeps precision high on technical docs.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`principles/single-responsibility.md`](../../.context-factory/principles/single-responsibility.md), [`rules/typescript/common/pragmatic-design.md`](../../.context-factory/rules/typescript/common/pragmatic-design.md).

## 4. Consequences & Migration Impact

- **Positive:** Every `CopyLintFinding` carries both human-readable `rule` and stable `ruleId`; `SKILL.md` stays auto-triggerable and `<= 80` lines; `references/rules.md` and `references/surfaces.md` each stay well under `120` lines; CI auto-discovers `references/surfaces.md` with zero workflow edits.
- **Tradeoffs / Follow-ups:** Never renumber `R01`–`R28` in future changes (leave gaps if retiring a rule); update `types/catalog.d.ts`, `tests/lint-copy.test.ts`, and `evals/shut-up-shakespeare/` to validate `ruleId` and `references/surfaces.md`.

## 5. Verification Criteria

- `tests/lint-copy.test.ts` asserts `ruleId` (`R01`–`R12`) and precision/edge cases (emoji exclusion of `©`/`®`/`™`/`✔`, `not just X, but Y`, curly quotes, trailing `-ing`, chatbot phrases, new AI vocab).
- `tests/catalog-contract.test.ts` confirms `SKILL.md <= 80` lines, all `references/*.md <= 120` lines, valid links, and `--strict` `0/0` across every catalog file and `README.md`.
- `pnpm eval` verifies new AI-tells Tier-1 fixtures, `references/surfaces.md` contract checks, Tier-2 trigger alignment, and Tier-3 offline behavioral grading.
