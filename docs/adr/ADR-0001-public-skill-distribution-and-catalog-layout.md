---
id: ADR-0001
title: Public Skill Distribution and Flattened Catalog Layout
date: 2026-12-27
status: accepted
owner: architect-agent
featureContext: ../context/public-skills-foundation-2026-12-27/CONTEXT.md
---

# ADR-0001: Public Skill Distribution and Flattened Catalog Layout

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `markromolecule/skills` must be publicly installable via `npx` across coding agents while isolating the maintainer's `.context-factory/` submodule and giving `shut-up-shakespeare` a self-contained consumer contract (rules, `CONTENT.md` template, zero-dependency copy-linter, UI/UX layering).
- **Constraints:** Zero npm registry overhead desired; `npx skills@latest add markromolecule/skills` compatibility required; `.context-factory/` and local harness files (`.agents`, `.claude`, `AGENTS.md`, `CLAUDE.md`) must never leak to consumers; default branch stays `master`.
- **Success Condition:** External users install any skill with one `npx skills@latest add markromolecule/skills` command, run bundled skill tools with plain Node.js (no `npm install`), and layer `shut-up-shakespeare` cleanly onto any visual UI/UX skill.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                   | How It Works                                                                                                                                                                                     | Pros                                                                                                                                                    | Cons / Risks                                                                                                            | Best When                                                                                       |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **A. Flat `skills/<name>/` catalog + `npx skills@latest add`**           | Skills live at `skills/<name>/SKILL.md` with self-contained `agents/openai.yaml`, `references/`, `templates/`, and zero-dep `.mjs` scripts; categories live in frontmatter `tags` + `README.md`. | Universal compatibility across `skills.sh` & third-party installers; zero npm release maintenance; self-contained skills work in non-JS consumer repos. | Flat folder requires naming discipline once catalog exceeds ~30 skills.                                                 | Public multi-agent skill catalogs optimizing for frictionless `npx skills@latest add` adoption. |
| **B. Categorized `skills/<category>/<name>/` + `npx skills@latest add`** | Keeps nested directories (`skills/engineering/...`, `skills/productivity/...`) relying on installer depth traversal.                                                                             | Mirrors `.context-factory` taxonomy on disk.                                                                                                            | Deeper nesting breaks simpler 1-level skill scanners and adds empty category dirs; moving paths later breaks deep URLs. | Large internal taxonomies controlled by a single custom installer.                              |
| **C. Custom npm CLI package (`npx @markromolecule/skills`)**             | Publishes a Node CLI to npm that copies/links bundled skills into consumer repos.                                                                                                                | Full control over interactive UX, custom flags, and branded `npx` command.                                                                              | Ongoing npm publishing, OIDC/token setup, versioning, and lockfile drift vs `skills.sh` standard.                       | Paid or proprietary ecosystems requiring bespoke install hooks.                                 |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Flat `skills/<name>/` catalog + `npx skills@latest add`**
- **Why:** Best satisfies KISS and universal agent compatibility (`npx skills@latest add markromolecule/skills`, mirroring `emilkowalski/skills`) with zero npm maintenance burden. Keeping each skill self-contained (`SKILL.md`, `agents/openai.yaml`, `references/`, `templates/CONTENT.md`, zero-dep `scripts/lint-copy.mjs`) guarantees portability across any consumer stack, while repo-root `CONTENT.md` + optional `DESIGN.md` awareness enables clean, skill-agnostic UI/UX layering.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`principles/single-responsibility.md`](../../.context-factory/principles/single-responsibility.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** One-command public install, zero npm secrets/publish pipeline, consumer-ready `.mjs` copy-linter without `npm install`, clean separation between visual design (`DESIGN.md`) and UI copy (`CONTENT.md`).
- **Tradeoffs / Follow-ups:** Migrate existing stub from `skills/engineering/shut-up-shakespeare/` to `skills/shut-up-shakespeare/` and delete empty `skills/engineering/` and `skills/productivity/` folders; keep `.gitignore`, `.prettierignore`, and personal harness files untracked publicly via local `.git/info/exclude` and scoped Prettier globs.

## 5. Verification Criteria

- CI runs `npx skills@latest add . --list` (or isolated clone equivalent) and verifies only public `skills/<name>/` entries are discovered and zero `.context-factory` skills leak.
- Unit tests verify `skills/shut-up-shakespeare/scripts/lint-copy.mjs` runs via plain `node` with zero third-party imports and that `SKILL.md`, `agents/openai.yaml`, and `templates/CONTENT.md` conform to contract.
