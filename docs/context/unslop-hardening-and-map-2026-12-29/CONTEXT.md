---
feature: unslop-hardening-and-map
date: 2026-12-29
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Hype Linter Hardening, Trigger Polish, Self-Review & `UNSLOP-MAP.md`

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** (1) `scripts/lint-copy.mjs` misses `"Not only fast but also simple"` and `"A powerful, world-class solution"`; (2) `SKILL.md` `description` lacks everyday symptom triggers (`button text`, `error messages`, `when text sounds AI-written`); (3) Pass-2 self-review omits non-regex AI tells (`vague attribution`, `forced groups of three`, `generic endings`); and (4) multi-file unslop passes need an optional lightweight consumer audit index (`UNSLOP-MAP.md`).
- **User Value:** Stronger hype detection in the CLI linter, sharper skill activation on real developer prompts, tighter non-regex self-review, and a clean optional ≤ 60-line `UNSLOP-MAP.md` for multi-file audits without duplicating `CONTENT.md`.
- **Success Criteria:**
  - `lint-copy.mjs` flags `"Not only fast but also simple"`, `"A powerful, world-class solution"`, and close hype siblings (`best-in-class`, `industry-leading`, `state-of-the-art`, `next-generation`, `groundbreaking`) with failing unit tests in `tests/lint-copy.test.ts`.
  - `SKILL.md` `description` includes `button text`, `error messages`, `READMEs`, `code comments`, and `sounds AI-written`, verified by Tier-2 `prompts.json` trigger checks.
  - Pass-2 self-review in `SKILL.md` (≤ 80 lines) and `references/rules.md` (≤ 120 lines) explicitly covers vague attribution, forced groups of three, and generic endings.
  - `references/unslop-map-template.md` provides a clean ≤ 60-line consumer `UNSLOP-MAP.md` starter (Audited Surfaces, Verified Fact Pointers, Exempt Paths, `CONTENT.md`/`DESIGN.md` links) and every file in `skills/` passes `--strict` self-lint `0/0`.

## 2. Actors, Ownership & Boundaries

| Actor / System         | Permissions / Authority                                            | Boundary Touched                                  |
| ---------------------- | ------------------------------------------------------------------ | ------------------------------------------------- |
| Coding / Writing Agent | Routes on triggers, runs linter, optionally writes `UNSLOP-MAP.md` | `skills/productivity/shut-up-shakespeare/**`      |
| Consumer Developer     | Uses `CONTENT.md` (UI copy) and optional `UNSLOP-MAP.md` (audits)  | Consumer repos (`CONTENT.md`, `UNSLOP-MAP.md`)    |
| Repo CI & Eval Harness | Enforces caps, unit tests, Tier-2 triggers, `--strict` `0/0`       | `tests/*.test.ts`, `evals/shut-up-shakespeare/**` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Extend `scripts/lint-copy.mjs`: match `not only ... but also` in `AI_CADENCE_PATTERNS` and add hype words (`powerful`, `world-class`, `best-in-class`, `industry-leading`, `state-of-the-art`, `next-generation`, `groundbreaking`) to `INFLATED_VOCABULARY`, with failing tests for `"Not only fast but also simple"` and `"A powerful, world-class solution"` in `tests/lint-copy.test.ts`.
  - Update `SKILL.md` frontmatter `description` with concrete triggers (`button text`, `error messages`, `UI strings`, `READMEs`, `guides`, `specs`, `ADRs`, `code comments`, `when text sounds AI-written`), add the 3 pstack non-regex self-review checks (vague attribution, forced groups of three, generic endings) to Pass 2, and reference `references/unslop-map-template.md` for optional multi-file audits (staying ≤ 80 lines).
  - Add `skills/productivity/shut-up-shakespeare/references/unslop-map-template.md` (≤ 60-line consumer `UNSLOP-MAP.md` starter: context links, Audited Surfaces table, Verified Fact Pointers, Exempt Paths; never duplicates `CONTENT.md` prose).
  - Sync `references/rules.md` (≤ 120 lines), `evals/shut-up-shakespeare/{eval.json,prompts.json}`, and `README.md`.
- **Non-Goals (Explicitly Excluded):**
  - Adding new subdirectories beyond `references/` + `scripts/` (`ADR-0004`) or exceeding `SKILL.md <= 80` / `references/*.md <= 120` caps (`ADR-0006`).
  - Replacing `CONTENT.md` or adding new CLI flags to `lint-copy.mjs` for `UNSLOP-MAP.md`.
  - Creating an internal skill-folder map file inside `skills/productivity/shut-up-shakespeare/`.

## 4. Key Scenarios & Recovery

| Scenario                  | Trigger                                                                          | Expected Outcome                                                          | Failure / Recovery                                            |
| ------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Hype phrases caught       | `"Not only fast but also simple"` / `"A powerful, world-class solution"`         | Both fail with `no-ai-cadence` and `no-inflated-vocabulary`               | Failing unit tests in `tests/lint-copy.test.ts` lock behavior |
| Everyday trigger match    | Prompt asks to fix `"button text"`, `"error messages"`, or `"sounds AI-written"` | Matches `SKILL.md` `Use when` clause; Tier-2 `prompts.json` passes        | Non-triggers remain excluded by `Do not use` clause           |
| Multi-file consumer audit | Agent audits multiple screens/docs/files across sessions                         | Scaffolds optional `UNSLOP-MAP.md` (≤ 60 lines) tracking surfaces & facts | Skipped on single-file or one-off text edits (zero friction)  |
| Branching at `plan` time  | `HEAD` is merged `feat/005-production-skill-quality`                             | `plan` branches fresh from `origin/master` (`2333b27`), never nested      | Guard verifies base ref before creating `feat/006-*`          |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                                  | State      | Fact & Consequence                                                                            |
| --------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs:76-82` | `verified` | Matches `not just` only; misses `not only ... but also`, `powerful`, `world-class`            |
| `skills/productivity/shut-up-shakespeare/SKILL.md:1-52`               | `verified` | 52 lines (28 lines headroom under `<= 80` cap); ready for trigger polish, Pass 2, map pointer |
| `skills/productivity/shut-up-shakespeare/references/rules.md:1-95`    | `verified` | 95 lines (25 lines headroom under `<= 120` cap); `"Powerful data export"` already backticked  |
| `evals/shut-up-shakespeare/prompts.json:6-38`                         | `verified` | Tier-2 trigger checks ready for `button text`, `error messages`, `sounds AI-written`          |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _No new ADR required (preserves `ADR-0004` 2-folder layout & `ADR-0006` line budgets)._
  - [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md) — Minimal 2-folder skill layout & strict self-lint (`accepted`)
  - [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md) — Three-tier evals & anti-bloat caps (`accepted`)

## 7. Open Unknowns & Blockers

_None — all scope, naming (`UNSLOP-MAP.md`), and hype-list decisions confirmed._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-29`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr` (none needed — stays within `ADR-0004` & `ADR-0006`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
