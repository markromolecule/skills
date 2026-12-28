---
name: shut-up-shakespeare
description: Strip AI filler from UI copy, Markdown docs, and code comments. Enforces plain, fact-based writing with zero em-dashes, inflated vocabulary, or hype. Pairs cleanly with UI/UX skills and manages optional repo-root CONTENT.md for UI copy.
tags: [engineering, writing, documentation, ui-ux, plain-language, anti-slop]
---

# Shut Up Shakespeare

Write plain, direct text backed by real facts. Cut AI filler from UI copy, Markdown docs, and code comments.

## Scope

| Surface       | Covers                                   | `CONTENT.md`                                                                             |
| ------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| UI copy       | Buttons, labels, errors, empty states    | Read or create from [`references/content-template.md`](./references/content-template.md) |
| Markdown docs | READMEs, guides, specs, ADRs, changelogs | Read if present; do not create                                                           |
| Code comments | Inline comments, JSDoc, TSDoc, `#` notes | Read if present; do not create                                                           |

Do not change visual layout, CSS tokens, spacing, or `DESIGN.md` rules.

## Core Rules

Read [`references/rules.md`](./references/rules.md) for the full ban list, surface limits, and UI/UX layering rules:

1. **Plain words:** Write at a 6th to 8th grade level. Prefer short verbs (`use`, `start`, `fix`, `save`, `run`).
2. **Clean punctuation:** Ban em-dashes (`—`), spaced en-dashes (`–`), double hyphens (`--`), and repeated `!` (`!!`).
3. **Zero AI filler:** Cut inflated words (`delve`, `elevate`, `seamless`, `leverage`, `robust`, `utilize`) and throat-clearing (`In this section`, `It is worth noting`).
4. **Verified facts:** Base every claim on real code, docs, or `CONTENT.md`. Cut hype and guesses.
5. **Short, direct lines:** Use active voice and keep sentences under 25 words.

## Steps

1. **Check facts first:** For UI copy, read or create repo-root `CONTENT.md` and confirm it before rewriting screens. Ask 2 to 3 short questions only when core facts conflict. For docs and comments, read existing code and docs directly.
2. **Rewrite the text:** Apply [`references/rules.md`](./references/rules.md). Run the copy pass after visual layout when pairing with a UI/UX skill.
3. **Lint and report `Before | After | Why`:**
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --file <path> [--content-md CONTENT.md] [--max-words 25]
   node <path-to-skill>/scripts/lint-copy.mjs --text "Your text here"
   ```
   Fix every reported error without weakening rules. Show key edits in a `Surface | Before | After | Why` table.
