---
id: ADR-0004
title: Minimal Two-Folder Skill Layout and Strict Self-Linting
date: 2026-12-28
status: accepted
owner: architect-agent
featureContext: ../context/simplify-shut-up-shakespeare-2026-12-28/CONTEXT.md
---

# ADR-0004: Minimal Two-Folder Skill Layout and Strict Self-Linting

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `skills/shut-up-shakespeare/` grew to 4 subdirectories and 6 files (`1,286` lines), duplicating rules across `SKILL.md`, `references/ui-ux-layering.md`, `references/copy-rules-and-bans.md`, and `templates/CONTENT.md`, keeping an entire `agents/` folder for a 4-line optional `openai.yaml`, carrying a 1,036-line `lint-copy.mjs`, and failing its own linter on `copy-rules-and-bans.md:37`.
- **Constraints:** Preserve flat top-level `skills/<name>/` (`ADR-0001`), preserve `scripts/lint-copy.mjs` CLI path/flags/exports (`ADR-0003`), keep zero runtime dependencies, and ensure `npx skills@latest add` discovery and deterministic CI/evals (`ADR-0002`) stay green.
- **Success Condition:** A minimal, uncluttered skill layout where every file under `skills/shut-up-shakespeare/` and `README.md` passes `lint-copy.mjs --strict` with zero errors and zero warnings.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                                 | How It Works                                                                                                                                                                                                                    | Pros                                                                                                                 | Cons / Risks                                                                                                              | Best When                                                                          |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **A. Two folders (`references/` + `scripts/`), 4 files, refactored linter**            | Keep `SKILL.md`, merge bans + UI layering into `references/rules.md`, move starter to `references/content-template.md`, drop `agents/`, refactor `lint-copy.mjs` (~450 lines), enforce `--strict` self-lint on all skill files. | Cuts dirs from 4→2 and lines by >55%; clean separation of rules vs starter template vs script; zero duplicate prose. | Updates internal reference paths in `ci.yml`, `eval.json`, and `README.md` (amends path-preservation note in `ADR-0003`). | Lean public skills balancing low directory clutter with clean progressive loading. |
| **B. Ultra-flat (`scripts/` only), 3 files (`SKILL.md`, `RULES.md`, `lint-copy.mjs`)** | Inline the `CONTENT.md` starter inside a root-level `RULES.md` and drop both `references/` and `templates/`.                                                                                                                    | Fewest files and folders possible.                                                                                   | Forces agents reading rules for docs/comments to also load the UI `CONTENT.md` template every time.                       | Tiny skills with no conditional template artifact.                                 |
| **C. Three folders (keep `templates/CONTENT.md`, drop `agents/` only)**                | Keep `templates/CONTENT.md` path unchanged, merge references into `references/rules.md`, drop `agents/openai.yaml`.                                                                                                             | Keeps `templates/CONTENT.md` path unchanged in `ci.yml`.                                                             | Still leaves 3 subdirectories for a 4-file skill; `templates/` holds a single 35-line file.                               | Repos with multiple templates per skill.                                           |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Two folders (`references/` + `scripts/`), 4 files, refactored linter**
- **Why:** Eliminates two single-file directories (`agents/` and `templates/`) and one redundant reference (`ui-ux-layering.md`) while keeping `references/content-template.md` cleanly lazy-loaded only when UI copy needs `CONTENT.md`. Refactoring `scripts/lint-copy.mjs` removes duplicated string/regex loops and expanded inflection boilerplate without changing any CLI flag or exported function, and enforcing `--strict` self-lint across every file under `skills/shut-up-shakespeare/` guarantees the skill permanently obeys its own rules.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`principles/single-responsibility.md`](../../.context-factory/principles/single-responsibility.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** `skills/shut-up-shakespeare/` drops from 4 dirs / 6 files / 1,286 lines to 2 dirs / 4 files / ~560 lines; `scripts/lint-copy.mjs` CLI path and API stay 100% backward-compatible; every skill file obeys `--strict` self-lint.
- **Tradeoffs / Follow-ups:** Amends `ADR-0001` (`agents/openai.yaml` and `templates/CONTENT.md` layout) and `ADR-0003` (`references/copy-rules-and-bans.md` path); requires updating `.github/workflows/ci.yml`, `evals/shut-up-shakespeare/eval.json`, `tests/catalog-contract.test.ts`, `README.md`, and `CHANGELOG.md`.

## 5. Verification Criteria

- `tests/catalog-contract.test.ts` runs `lint-copy.mjs --strict` across `README.md` and every `.md`/`.mjs` file in `skills/shut-up-shakespeare/` with `0` errors and `0` warnings.
- `tests/lint-copy.test.ts` and `evals/shut-up-shakespeare/eval.test.ts` pass all unit and 9 multi-surface eval scenarios against refactored `scripts/lint-copy.mjs`.
- `.github/workflows/ci.yml` `npx-install-check` verifies `SKILL.md`, `references/rules.md`, `references/content-template.md`, and `scripts/lint-copy.mjs` install and execute cleanly.
