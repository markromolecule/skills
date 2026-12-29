---
name: shut-up-shakespeare
description: Strip AI filler from UI copy, Markdown docs, and code comments. Enforces plain, fact-based writing with zero em-dashes, inflated vocabulary, or hype. Use when writing, editing, or reviewing button text, error messages, UI strings, READMEs, guides, specs, ADRs, or code comments, or when text sounds AI-written. Do not use for visual layout, CSS styling, or code logic changes.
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

For multi-file audits, optionally track surfaces in `UNSLOP-MAP.md` using [`references/unslop-map-template.md`](./references/unslop-map-template.md). Skip it on single-file edits.

## Core Rules

Read [`references/rules.md`](./references/rules.md) for the full ban list, surface limits, and UI/UX layering rules:

1. **Plain words:** Write at a 6th to 8th grade level. Prefer short verbs (`use`, `start`, `fix`, `save`, `run`).
2. **Clean punctuation:** Ban em-dashes (`—`), spaced en-dashes (`–`), double hyphens (`--`), and repeated `!` (`!!`).
3. **Zero AI filler:** Cut inflated words (`delve`, `elevate`, `powerful`, `world-class`, `seamless`, `leverage`, `robust`, `utilize`), weak padding (`allows you to easily`, `designed to help you`), and throat-clearing (`In this section`, `It is worth noting`).
4. **Verified facts:** Base every claim on real code, docs, or `CONTENT.md`. Cut hype and guesses.
5. **Short, direct lines:** Use active voice and keep sentences under 25 words.

## Examples

| Surface | Bad                                       | Good                                       |
| ------- | ----------------------------------------- | ------------------------------------------ |
| UI      | `Elevate your workflow — seamless setup!` | `Create workspace`                         |
| Doc     | `In this section, we will delve into CLI` | `Run --file to lint Markdown or comments.` |
| Comment | `// Here we increment the retry count`    | _(deleted; code already states `count++`)_ |

## Steps

1. **Check facts first:** For UI copy, read or create repo-root `CONTENT.md` and confirm it before rewriting screens. Ask 2 to 3 short questions only when core facts conflict. For docs and comments, read existing code and docs directly.
2. **Rewrite the text:** Apply [`references/rules.md`](./references/rules.md). Run the copy pass after visual layout when pairing with a UI/UX skill.
3. **Pass 1 (Mechanical lint):** Execute the bundled script (run it; do not read its source into context):
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --file <path> [--content-md CONTENT.md] --strict
   node <path-to-skill>/scripts/lint-copy.mjs --text "Your text here" --strict
   ```
   Fix every reported error without weakening rules.
4. **Pass 2 (Self-review beyond the linter):**
   - **Deletion test:** Cut any sentence, intro, or comment that adds no real fact, limit, or _why_.
   - **Fact grounding:** Trace every number, flag, and behavior to code, docs, or `CONTENT.md`.
   - **Vague attribution:** Cut `experts say`, `industry standards`, or `studies show`; name the source or delete.
   - **Forced groups of three:** Cut padded triads (`fast, reliable, and scalable`); keep only verified traits.
   - **Generic endings:** Cut filler sign-offs (`Ready to get started?`, `Happy coding!`); end on the final fact or command.
   - **Summary:** Report key edits in a `Surface | Before | After | Why` table.
