---
feature: stable-rules-and-craft-checks
date: 2026-12-31
status: ready # draft | grilling | ready | shipped | archived
grill_status: completed # pending | completed | auto-clear | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Stable Rule IDs, Expanded AI-Tell Linting, and Craft Checks

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence; never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `shut-up-shakespeare` lacks stable citable rule IDs and still misses several recurring AI tells (10 high-signal AI words, 3 corporate metaphors, `"not just X, but Y"` without `"also"`, `"stands as a"` / `"boasts"`, decorative emojis, curly quotes, chatbot/sycophancy phrases, trailing `-ing` fluff, and prose craft checks like the project-swap test).
- **User Value:** Combine stable, citable rule IDs (`R01`–`R28`) and deeper prose craft checks with `shut-up-shakespeare`'s auto-triggering, zero-dependency linter, multi-surface budgets, and 3-tier evals.
- **Success Criteria:**
  - `scripts/lint-copy.mjs` emits stable `ruleId` (`R01`–`R12`) alongside `rule`, enforces the confirmed error/warning split, and passes dedicated unit/CLI tests with zero regressions on clean fixtures or `--strict` self-lint (`0/0`).
  - `SKILL.md` (`<= 80` lines), `references/rules.md` (`<= 120` lines, stable `R01`–`R28`), and `references/surfaces.md` (`<= 120` lines) document all mechanical and Pass-2 craft rules cleanly.
  - `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run` and local `npx skills` archive install pass cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System | Permissions / Authority                            | Boundary Touched                                  |
| -------------- | -------------------------------------------------- | ------------------------------------------------- |
| Skill consumer | Installs via `npx skills@latest add` & runs linter | `skills/productivity/shut-up-shakespeare/**`      |
| Coding agent   | Auto-triggers or invokes `/shut-up-shakespeare`    | `SKILL.md` triggers, `references/*.md`, Pass-1/2  |
| Repo CI / eval | Validates budgets, links, tests, and evals         | `tests/*.test.ts`, `evals/shut-up-shakespeare/**` |

## 3. Scope & Non-Goals

- **In Scope:**
  - **Linter & Types (`R01`–`R12`):** Add required `ruleId` to `CopyLintFinding` (`types/catalog.d.ts`) and `scripts/lint-copy.mjs` (`[Rxx/rule]` CLI formatting); add Pass-1 errors (`R03` decorative emojis excluding `©®™℠✓✔✗✘×`, `R04` 10 AI words + `north star`/`flywheel`/`nexus`, `R05` `not just X, but Y` + `stands as a` + `boasts`, `R06` chatbot/sycophancy phrases) and Pass-1 warnings (`R09` curly quotes, `R11` trailing `-ing` fluff); lock in unit/CLI tests in `tests/lint-copy.test.ts`.
  - **Skill & References (`R01`–`R28`):** Split surface guides into `references/surfaces.md`; rewrite `references/rules.md` around stable `R01`–`R28` (never renumbered; removed rules leave gaps), adding Pass-2 craft rules (`R13`–`R28`: deletion/project-swap test, concrete mechanisms, vague attribution, triads, generic endings, one name per concept, ambiguous nouns like `surface`/`vector`/`primitive`/`scaffolding`, fake `from X to Y`, dash-substitute parens, mid-sentence colons, bold discipline, sentence case headings, `may` hedge cap, weak adverbs, literal phrasing, whole sentences); upgrade `SKILL.md` (`<= 80` lines, auto-triggerable, `Surface | Rule | Before | After | Why`).
  - **Evals:** Add Tier-1 AI-tells bad/good fixtures (`bad-ai-tells.md`, `good-ai-tells.md`), update `eval.json` contracts (including `references/surfaces.md`), and add a Tier-3 behavioral case (`ai-tells-cleanup`) in `prompts.json` + `eval.test.ts`.
- **Non-Goals (Explicitly Excluded):**
  - Setting `disable-model-invocation: true` or dropping UI copy, `CONTENT.md`, `DESIGN.md`, `UNSLOP-MAP.md`, or code-comment support.
  - Adding third-party runtime dependencies to `scripts/lint-copy.mjs` or new directories beyond `references/` and `scripts/` (`ADR-0004`).

## 4. Key Scenarios & Recovery

| Scenario               | Trigger                                                 | Expected Outcome                                                       | Failure / Recovery                                               |
| ---------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Primary unslop pass    | Agent rewrites UI copy, Markdown docs, or code comments | Pass-1 linter flags `R01`–`R12`; Pass-2 applies `R13`–`R28`            | Fix findings & cite rule IDs until `--strict` exits `0`          |
| Technical symbol guard | Text uses `©`, `®`, `™`, `✔`, `vector`, `surface`       | Legal/check symbols and literal technical nouns trigger zero errors    | Emoji regex excludes `©®™℠✓✔✗✘×`; ambiguous nouns stay in `R19`  |
| Masked spans           | Markdown fences, inline code, URLs, strings, pragmas    | Curly quotes, emojis, and banned words inside masked spans are skipped | Regression tests verify zero false positives inside masked spans |
| Anti-bloat enforcement | Updating `SKILL.md`, `rules.md`, and `surfaces.md`      | `SKILL.md <= 80`, all `references/*.md <= 120`, `--strict` `0/0`       | `tests/catalog-contract.test.ts` fails fast on cap or lint drift |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                           | State      | Fact & Consequence                                                                                      |
| --------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| `skills/productivity/shut-up-shakespeare/SKILL.md:1-57`               | `verified` | Currently 57/80 lines; auto-triggerable `Use when / Do not use` description                             |
| `skills/productivity/shut-up-shakespeare/references/rules.md:1-101`   | `verified` | Currently 101/120 lines; lines 65–101 hold surface rules (37 lines), ideal for `references/surfaces.md` |
| `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs:8-178` | `verified` | Zero-dep linter; existing clean catalog files & `good-*` fixtures have zero hits on new patterns        |
| `tests/lint-copy.test.ts:241-254`                                     | `verified` | Existing doc-slop test uses `crucial`; update assertion so `R04` + `R05` expectations remain exact      |
| `types/catalog.d.ts:18-26`                                            | `verified` | `CopyLintFinding` interface adds `readonly ruleId: string` cleanly                                      |
| `tests/catalog-contract.test.ts:21-25,316-333,438-479`                | `verified` | Enforces `SKILL.md <= 80`, `references/*.md <= 120`, `--strict` `0/0` on `README.md` + all skill files  |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0004`](../../adr/ADR-0004-minimal-two-folder-skill-layout-and-strict-self-lint.md): Minimal 2-folder skill layout (`references/`, `scripts/`) and `--strict` self-linting.
  - [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md): Three-tier skill evals and mechanical line budgets (`SKILL.md <= 80`, `references/*.md <= 120`).
  - [`ADR-0007`](../../adr/ADR-0007-stable-rule-ids-and-surfaces-split.md): Stable `R01`–`R28` rule IDs, high-precision severity split, and `references/surfaces.md` extraction.

## 7. Open Unknowns & Blockers

| Question | Owner | Blocks `ready`? | Resolution |
| -------- | ----- | --------------- | ---------- |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-31`)
- [x] `grill-with-docs` completed (`grill_status: completed`), clear with 0 unknowns/forks (`auto-clear`), or explicit user opt-out (`user-opted-out`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
