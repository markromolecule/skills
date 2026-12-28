---
id: ADR-0005
title: Categorized Two-Level Skills Catalog Layout
date: 2026-12-28
status: accepted
owner: architect-agent
featureContext: ../context/categorized-skills-layout-2026-12-28/CONTEXT.md
---

# ADR-0005: Categorized Two-Level Skills Catalog Layout

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `ADR-0001` placed skills flat at `skills/<name>/SKILL.md` out of concern that nested categories could break simpler skill installers. As the catalog expands across domains, a flat `skills/` folder becomes harder to browse and organize.
- **Constraints:** `npx skills@latest add markromolecule/skills` discovery (`--list`) and single-skill installs (`--skill <name>`) must continue working identically; consumer repos receive flat `<agent>/skills/<name>/` installs; zero empty placeholder category dirs; no npm publishing (`ADR-0001` distribution model retained).
- **Success Condition:** Every public skill lives at `skills/<category>/<skill-name>/SKILL.md` (with `shut-up-shakespeare` under `skills/productivity/shut-up-shakespeare/`), verified by catalog tests, evals, and live `npx skills` CI checks.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                        | How It Works                                                                                                                                                                               | Pros                                                                                                                    | Cons / Risks                                                                                                                                                   | Best When                                                                 |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **A. Strict 2-level `skills/<category>/<skill-name>/SKILL.md` (active dirs)** | Enforce kebab-case `<category>` and `<skill-name>`, globally unique skill names across categories, and zero empty category dirs; `npx skills` discovers recursively and flattens installs. | Clean domain grouping in git & GitHub; verified compatible with `npx skills@latest`; deterministic CI & contract tests. | Amends the flat-layout clause of `ADR-0001` and moves existing deep GitHub links (`skills/shut-up-shakespeare/` → `skills/productivity/shut-up-shakespeare/`). | Growing multi-domain skill catalogs prioritizing clean repo organization. |
| **B. Flexible mixed flat + nested discovery**                                 | Allow skills at either `skills/<name>/SKILL.md` or `skills/<category>/<name>/SKILL.md` using recursive `SKILL.md` scanning.                                                                | Zero moves for existing skills; permissive for contributors.                                                            | Inconsistent directory tree over time; harder to enforce clean catalog conventions.                                                                            | Multi-team monorepos migrating legacy skills incrementally.               |
| **C. Keep flat `skills/<name>/SKILL.md` (`ADR-0001`)**                        | Leave all skills directly under `skills/` and group solely by YAML `tags` and `README.md` tables.                                                                                          | Zero path churn for existing links.                                                                                     | Root `skills/` directory grows cluttered as unrelated domains accumulate.                                                                                      | Small catalogs (< 10 skills) or single-domain skill packs.                |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Strict 2-level `skills/<category>/<skill-name>/SKILL.md` (active dirs)**
- **Why:** Empirical testing on `npx skills@latest` (`2026-12-28`) confirmed recursive discovery across `skills/<category>/<skill-name>/SKILL.md` AND automatic flattened installation into consumer repos (`./.claude/skills/<skill-name>/`). Enforcing a strict 2-level layout with globally unique `<skill-name>` values and zero empty category folders keeps the repository organized for future growth without hurting `npx skills` compatibility.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`principles/single-responsibility.md`](../../.context-factory/principles/single-responsibility.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Clean domain grouping (`skills/productivity/shut-up-shakespeare/`), unchanged consumer `npx skills@latest add markromolecule/skills --skill shut-up-shakespeare` command, automatic collision guard on duplicate skill names across categories.
- **Tradeoffs / Follow-ups:** Supersedes only the flat-layout clause of `ADR-0001` (GitHub + `npx skills` distribution and harness isolation remain active); updates `tests/catalog-contract.test.ts`, `tests/lint-copy.test.ts`, `evals/shut-up-shakespeare/eval.json`, `.github/workflows/ci.yml`, `README.md`, and `CHANGELOG.md`.

## 5. Verification Criteria

- `tests/catalog-contract.test.ts` enforces strict `skills/<category>/<skill-name>/SKILL.md` structure, kebab-case naming, globally unique skill names, non-empty category dirs, synced `README.md` links, and `--strict` self-linting across all `shut-up-shakespeare` files.
- `.github/workflows/ci.yml` `npx-install-check` discovers all skills under `skills/*/*/SKILL.md`, asserts zero harness leaks, installs `--skill shut-up-shakespeare` cleanly to `.claude/skills/shut-up-shakespeare/`, and runs the installed `lint-copy.mjs`.
- `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` pass cleanly.
