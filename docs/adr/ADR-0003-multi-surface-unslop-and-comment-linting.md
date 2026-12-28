---
id: ADR-0003
title: Multi-Surface Anti-Slop Architecture and Zero-Dep Code Comment Extraction
date: 2026-12-28
status: accepted
owner: architect-agent
featureContext: ../context/generalize-shut-up-shakespeare-2026-12-28/CONTEXT.md
---

# ADR-0003: Multi-Surface Anti-Slop Architecture and Zero-Dep Code Comment Extraction

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `skills/shut-up-shakespeare/` is currently coupled to UI microcopy and mandatory repo-root `CONTENT.md` scaffolding, while `scripts/lint-copy.mjs` only masks plain text and Markdown. Generalizing the skill to unslop Markdown docs and code comments risks bloating `SKILL.md`, breaking existing file paths, or adding runtime dependencies.
- **Constraints:** Preserve zero-dependency `node:*` runtime for `scripts/lint-copy.mjs` (`tests/lint-copy.test.ts:145`), preserve existing skill paths (`references/copy-rules-and-bans.md`, `references/ui-ux-layering.md`, `scripts/lint-copy.mjs`), keep `SKILL.md` lean, and verify all surfaces via deterministic `node:test` suites (`ADR-0002`).
- **Success Condition:** One concise `shut-up-shakespeare` skill cleanly covers UI microcopy, Markdown docs, and code comments/docstrings with deterministic CLI linting and zero breaking path changes.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                         | How It Works                                                                                                                                                                                                         | Pros                                                                                                                     | Cons / Risks                                                                                                           | Best When                                                                          |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **A. Lean universal core + conditional `CONTENT.md` + zero-dep comment lexer** | Keep `SKILL.md` universal (~60–70 lines), keep 2 compact references, trigger `CONTENT.md` only for UI/product copy, add high-signal doc-slop rules + `--max-words` + zero-dep comment extraction in `lint-copy.mjs`. | Zero bloat, zero breaking paths, zero dependencies, deterministic linting across UI, Markdown, and source code comments. | Lightweight comment scanner must safely skip string literals, template literals, URLs, and compiler/linter pragmas.    | Single flagship anti-slop skill prioritizing speed, determinism, and low friction. |
| **B. Multi-mode rule profiles (`--mode ui\|docs\|comments`) + split refs**     | Create separate reference files per surface and distinct CLI rule/threshold profiles selected via `--mode`.                                                                                                          | Fine-grained per-surface defaults and isolated rule matrices.                                                            | Splits guidance across more files, forces users/agents to remember `--mode` flags, and duplicates overlapping rules.   | Large writing frameworks with divergent editorial stylebooks per channel.          |
| **C. Instruction-only expansion (text/Markdown linter unchanged)**             | Broaden `SKILL.md` and `references/` prose rules for docs and comments, leaving `lint-copy.mjs` limited to plain text and Markdown UI copy.                                                                          | Smallest code diff; zero risk of source-file comment parser edge cases.                                                  | Code comment slop cannot be verified deterministically in CLI or `evals/`; docs lose automated throat-clearing checks. | Pure prompt-only skills without a bundled deterministic verification script.       |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — Lean universal core + conditional `CONTENT.md` + zero-dep comment lexer**
- **Why:** Keeps `SKILL.md` short and token-efficient while removing non-UI friction (`CONTENT.md` is scaffolded only for UI/product copy and read passively if present on docs/comments). Extending `lint-copy.mjs` with a lightweight, zero-dep comment extractor (auto-detected by common code extensions) plus high-signal doc/prose AI-slop patterns and `--max-words` keeps one simple mental model and gives deterministic `node:test` coverage across all three surfaces without breaking existing paths.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Agents can run `node lint-copy.mjs --file <ui|doc|source>` uniformly; UI/UX layering (`DESIGN.md` + `CONTENT.md`) remains intact; existing consumer links to `references/copy-rules-and-bans.md` and `scripts/lint-copy.mjs` do not break.
- **Tradeoffs / Follow-ups:** Comment extractor targets mainstream comment syntax (`//`, `/* */` for JS/TS/Go/Rust/CSS/Java/C-family and `#` for Python/Shell/Ruby/YAML/TOML) while masking quoted strings, inline code, URLs, JSDoc tags, and compiler directives (`@ts-*`, `eslint-*`, `prettier-*`, `biome-*`, `noqa`, `nolint`, `type: ignore`, shebangs). Uncommon languages fall back to `--text`.

## 5. Verification Criteria

- `tests/lint-copy.test.ts` proves zero non-`node:*` imports, accurate comment extraction with preserved line/column numbers, zero false positives on string literals/URLs/directives, doc-slop detection, and `--max-words` overrides.
- `evals/shut-up-shakespeare/eval.test.ts` adds deterministic bad/good fixture pairs for Markdown docs and code comments alongside existing UI copy scenarios.
- `tests/catalog-contract.test.ts` passes self-linting on `README.md`, `SKILL.md`, `references/ui-ux-layering.md`, and `scripts/lint-copy.mjs` comments.
