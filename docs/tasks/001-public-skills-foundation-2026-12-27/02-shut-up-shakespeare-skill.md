---
title: "Author shut-up-shakespeare Skill, CONTENT.md Template, Copy-Linter, and Public README"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/001-public-skills-foundation"
base_commit: "1f565bf"
status: planned
commit: ""
created: "2026-12-27"
tags: [task, phase, skill]
---

# Phase 02: Author `shut-up-shakespeare` Skill, `CONTENT.md` Template, Copy-Linter & Public `README.md`

## Objective

- Deliver the complete, self-contained `skills/shut-up-shakespeare/` package (plain-English UI copywriting rules, `agents/openai.yaml`, modular references, `templates/CONTENT.md`, zero-dependency `scripts/lint-copy.mjs`) and the public `README.md` catalog per [`ADR-0001`](../../adr/ADR-0001-public-skill-distribution-and-catalog-layout.md).

## Prerequisites

- Phase `01` completed and committed cleanly.
- Active branch must match `feat/001-public-skills-foundation` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/shut-up-shakespeare/SKILL.md` — YAML frontmatter (`name`, `description`, `tags`) + concise progressive-disclosure workflow: read-first repo-root `CONTENT.md` (scaffold from `templates/CONTENT.md` using repo facts first + quick interview only for missing facts), strict plain-English floor, skill-agnostic UI/UX layering (`DESIGN.md`-aware), `Before | After | Why` audit pass, and `lint-copy.mjs` verification.
  - `skills/shut-up-shakespeare/agents/openai.yaml` — complete `interface` metadata (`name`, `description`, `default_prompt`).
  - `skills/shut-up-shakespeare/references/copy-rules-and-bans.md` — hard bans (em-dashes `—`, spaced en-dashes ` – `, inflated/AI-cliché vocabulary with plain replacements, "not X, just Y" phrasing, hype punctuation), fact-grounding discipline, active voice, and UI microcopy slot word budgets.
  - `skills/shut-up-shakespeare/references/ui-ux-layering.md` — composable layering guide showing boundaries between visual skills (`ui-ux`, `apple-design`, `ui-ux-pro-max`, `frontend-design`, `DESIGN.md`) and `shut-up-shakespeare` (`CONTENT.md`).
  - `skills/shut-up-shakespeare/templates/CONTENT.md` — consumer repo-root copy reference template (Product Facts & Verified Claims, Domain Glossary / Allowed Terms, Voice & Plain-English Floor, UI Slot Budgets, Project Ban List, Before/After Examples).
  - `skills/shut-up-shakespeare/scripts/lint-copy.mjs` — zero-dependency Node ESM copy-linter exposing pure `lintText()` / `lintMarkdown()` helpers plus CLI (`--text`, `--file`, `--content-md`, `--json`, `--help`), ignoring fenced code blocks and honoring project allowlist terms from `CONTENT.md`.
  - `README.md` — public catalog overview, `npx skills@latest add markromolecule/skills` and `--skill shut-up-shakespeare` usage, catalog table with categories/tags, local test/eval guide, and license link.
- **Out of Scope:**
  - Repo test suites, eval fixtures, or GitHub Actions workflow files.
- **Applicable Rules & Principles:** [`naming-conventions.md`](../../../.context-factory/rules/global/naming-conventions.md), [`pragmatic-design.md`](../../../.context-factory/rules/typescript/common/pragmatic-design.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`single-responsibility.md`](../../../.context-factory/principles/single-responsibility.md).

## Tasks

- [ ] `02.1` — Author `skills/shut-up-shakespeare/references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, and `templates/CONTENT.md`.
- [ ] `02.2` — Implement zero-dependency `skills/shut-up-shakespeare/scripts/lint-copy.mjs` with deterministic rules (em-dashes, spaced en-dashes, inflated/AI-cliché vocabulary, hype exclamation chains, "not X, just Y" phrasing, sentence/slot length warnings) and clean CLI/JSON output.
- [ ] `02.3` — Author `skills/shut-up-shakespeare/SKILL.md`, populate `agents/openai.yaml`, and write the public catalog `README.md`.

## Verification

- **Checks:** `node skills/shut-up-shakespeare/scripts/lint-copy.mjs --help && node skills/shut-up-shakespeare/scripts/lint-copy.mjs --text "Save changes" && pnpm format:check && pnpm typecheck`
- **Test Cases:** Verify clean plain UI string exits `0`; verify AI fluff with em-dash + "elevate/seamless" exits `1` with actionable findings; verify `SKILL.md` links resolve cleanly on disk.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Over-eager regexes in `lint-copy.mjs` can false-positive on substrings or fenced code blocks; mitigate with word-boundary matching, markdown code-fence stripping, and `CONTENT.md` allowlist support (rigorously tested in Phase 03). Rollback: `git revert <phase-02-sha>`.
