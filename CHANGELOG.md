# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Stable, never-renumbered rule IDs (`R01` to `R28`) across `skills/productivity/shut-up-shakespeare/references/rules.md` and `scripts/lint-copy.mjs` (`CopyLintFinding.ruleId` and `[Rxx/rule]` CLI output, `ADR-0007`).
- Expanded mechanical linter checks in `scripts/lint-copy.mjs`: decorative emojis (`R03`, excluding `©`, `®`, `™`, `℠`, `✓`, `✔`, `✗`, `✘`, `×`), 10 AI vocabulary words plus 3 corporate metaphors (`R04`), `"not just X, but Y"` / `"stands as a"` / `"boasts"` (`R05`), chatbot sign-offs and sycophancy openers (`R06`), curly quote warnings (`R09`), and trailing `-ing` filler warnings (`R11`).
- Dedicated per-surface guide at `skills/productivity/shut-up-shakespeare/references/surfaces.md` and Tier-1/Tier-3 AI-tell evaluation fixtures (`evals/shut-up-shakespeare/fixtures/{bad,good}-ai-tells.md`).

### Changed

- Reorganized `shut-up-shakespeare` `SKILL.md` and `references/rules.md` around Pass-1 (`R01`–`R12`) and Pass-2 craft rules (`R13`–`R28`, including deletion/project-swap test, concrete mechanisms, fake ranges, bold discipline, sentence case, hedge cap, and literal phrasing) with `Surface | Rule | Before | After | Why` edit summaries.
- Generalized root `README.md` for a multi-skill catalog: removed the single-skill highlight section, added `--list` and `update` install commands, and documented the `Adding a Skill` contract.

## [1.0.0] - 2026-12-30

### Added

- `not only ... but also` antithesis cadence detection and 7 marketing hype terms (`powerful`, `world-class`, `best-in-class`, `industry-leading`, `state-of-the-art`, `next-generation`, `groundbreaking`) with unit/CLI tests in `skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs`.
- Optional `UNSLOP-MAP.md` starter template (`skills/productivity/shut-up-shakespeare/references/unslop-map-template.md`) for multi-file copy audits.
- Public `npx skills@latest add markromolecule/skills` flattened catalog layout (`skills/<name>/SKILL.md`).
- `shut-up-shakespeare` skill for plain, fact-based anti-slop writing with repo-root `CONTENT.md` scaffolding (UI copy), UI/UX skill layering, and zero-dependency linting.
- Zero-dependency C-style and hash code-comment extraction, doc/prose AI-slop bans, and `--max-words <n>` option in `skills/shut-up-shakespeare/scripts/lint-copy.mjs`.
- Markdown documentation and code-comment evaluation fixtures in `evals/shut-up-shakespeare/` plus linter self-lint checks.
- Semantic slop rules (`no-comment-narration`, weak filler phrases, and `no-wordy-filler` warning for `in order to`) in `scripts/lint-copy.mjs`.
- Mechanical anti-bloat caps (`SKILL.md <= 80` lines, `references/*.md <= 120` lines, `description` 40–1024 chars) and generic multi-skill discovery in catalog tests and CI (`ADR-0006`).
- Tier-2 trigger-routing checks (`evals/shut-up-shakespeare/prompts.json`) and opt-in zero-dependency Tier-3 local LLM behavioral eval runner (`pnpm eval:llm`, `evals/run-behavioral.ts`).
- Workflow-native deterministic CI/CD, `node:test` suites, `evals/shut-up-shakespeare/`, and tag-driven GitHub Releases.

### Changed

- Sharpened `shut-up-shakespeare` `SKILL.md` triggers (`button text`, `error messages`, `when text sounds AI-written`), expanded Pass-2 self-review and `references/rules.md` with non-regex checks (vague attribution, forced groups of three, generic endings), and synced Tier-2 trigger checks and `README.md`.
- Upgraded `shut-up-shakespeare` `SKILL.md` with explicit `Use when / Do not use` triggers, 3 contrasting `Bad → Good` examples, Pass-2 Deletion/Fact check, and "run, do not read" script guidance.
- Reorganized the public skills catalog to a strict 2-level `skills/<category>/<skill-name>/SKILL.md` layout (moved `shut-up-shakespeare` to `skills/productivity/shut-up-shakespeare/`), preserving `npx skills@latest add` discovery and flattened consumer installs (`ADR-0005`).
- Generalized `shut-up-shakespeare` (`SKILL.md` and `references/rules.md`) into a concise universal anti-slop core covering UI copy, Markdown documentation, and code comments with conditional `CONTENT.md` scaffolding (UI copy only).
- Decluttered `skills/shut-up-shakespeare/` to a 2-folder, 4-file layout (`SKILL.md`, `references/rules.md`, `references/content-template.md`, `scripts/lint-copy.mjs`), unslopped all skill docs, refactored `lint-copy.mjs`, and enforced `--strict` self-linting across every file in the skill.

### Removed

- Removed redundant `skills/shut-up-shakespeare/agents/openai.yaml`, `references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, and `templates/CONTENT.md` (consolidated into `references/rules.md` and `references/content-template.md`).

[Unreleased]: https://github.com/markromolecule/skills/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/markromolecule/skills/releases/tag/v1.0.0
