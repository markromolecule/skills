---
name: shut-up-shakespeare
description: Strip AI filler from UI copy, Markdown docs, and code comments. Enforces plain, fact-based writing with zero em-dashes, inflated vocabulary, or hype. Use when writing, editing, or reviewing button text, error messages, UI strings, READMEs, guides, specs, ADRs, or code comments, or when text sounds AI-written. Do not use for visual layout, CSS styling, or code logic changes.
tags: [engineering, writing, documentation, ui-ux, plain-language, anti-slop]
---

# Shut Up Shakespeare

Write plain, direct text backed by real facts. Cut AI filler from UI copy, Markdown docs, and code comments while preserving meaning and intended tone.

## Scope

| Surface       | Covers                                   | `CONTENT.md`                                                                             |
| ------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| UI copy       | Buttons, labels, errors, empty states    | Read or create from [`references/content-template.md`](./references/content-template.md) |
| Markdown docs | READMEs, guides, specs, ADRs, changelogs | Read if present; do not create                                                           |
| Code comments | Inline comments, JSDoc, TSDoc, `#` notes | Read if present; do not create                                                           |

Do not change visual layout, CSS tokens, spacing, or `DESIGN.md` rules.

For multi-file audits, optionally track surfaces in `UNSLOP-MAP.md` using [`references/unslop-map-template.md`](./references/unslop-map-template.md). Skip it on single-file edits.

## Core Rules

Read [`references/rules.md`](./references/rules.md) for stable rule IDs (`R01` to `R28`) and [`references/surfaces.md`](./references/surfaces.md) for UI budgets, UI/UX layering, doc rules, and comment rules.

1. Plain words (`R04`, `R10`, `R19`, `R26`). Write at a 6th to 8th grade level using active voice and short verbs (`use`, `start`, `fix`, `save`, `run`).
2. Clean punctuation (`R01`, `R02`, `R03`, `R09`). Ban em-dashes (`—`), spaced en-dashes (`–`), double hyphens (`--`), repeated `!`, decorative emojis, and curly quotes.
3. Zero AI filler (`R05`, `R06`, `R07`, `R11`). Cut antithesis hype, chatbot sign-offs, sycophancy openers, doc throat-clearing, trailing `-ing` tails, and comment narration.
4. Verified facts (`R13`, `R14`, `R15`, `R18`). Trace every claim to code, docs, or `CONTENT.md`. Cut any line that fits unchanged in another project's docs.
5. Clean structure (`R12`, `R16`, `R17`, `R20` to `R28`). Keep sentences under 25 words, avoid padded triads and generic endings, and write complete plain sentences.

## Examples

| Surface | Bad                                         | Good                                         |
| ------- | ------------------------------------------- | -------------------------------------------- |
| UI      | `Elevate your workflow — seamless setup 🚀` | `Create workspace`                           |
| Doc     | `Not just fast, but reliable, ensuring joy` | `Runs lint checks in 150 ms with zero deps.` |
| Comment | `// Here we increment the retry count`      | _(deleted; code already states `count++`)_   |

## Steps

1. Check facts first. For UI copy, read or create repo-root `CONTENT.md` and confirm it before rewriting screens. Ask 2 to 3 short questions only when core facts conflict. For docs and comments, read existing code and docs directly.
2. Rewrite the text. Apply [`references/rules.md`](./references/rules.md) and [`references/surfaces.md`](./references/surfaces.md). Run copy edits after visual layout when pairing with a UI/UX skill.
3. Pass 1 (Mechanical lint, `R01` to `R12`). Run the bundled script directly without reading its source into context:
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --file <path> [--content-md CONTENT.md] --strict
   node <path-to-skill>/scripts/lint-copy.mjs --text "Your text here" --strict
   ```
   Fix every reported finding without weakening rules.
4. Pass 2 (Self-review beyond the linter, `R13` to `R28`).
   - Run the deletion and project-swap test (`R13`) and verify every number, flag, and behavior (`R14`).
   - Cut vague attribution (`R15`), forced groups of three (`R16`), generic endings (`R17`), and abstract metaphors (`R19`).
   - Audit prose craft (`R20` to `R28`): fake ranges, dash parens, mid-sentence colons, bolding, sentence case, hedges, weak adverbs, and whole sentences.
   - Report key edits in a `Surface | Rule | Before | After | Why` table citing `R01` to `R28`.
