---
name: shut-up-shakespeare
description: Strip LLM slop from UI copy, Markdown docs, and code comments. Enforces plain, fact-based writing with zero em-dashes, inflated AI vocabulary, or filler prose. Layers cleanly onto UI/UX skills and manages optional repo-root CONTENT.md for UI copy.
tags: [engineering, writing, documentation, ui-ux, plain-language, anti-slop]
---

# Shut Up Shakespeare

Write like a clear engineer, not a dramatic poet or hype brochure. Cut LLM slop across UI copy, Markdown docs, and code comments using short, plain, verifiable words.

## Surface Routing (Load Only What You Need)

| Surface       | Examples                                 | Required Reference                                                            | `CONTENT.md` Rule                                                      |
| ------------- | ---------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| UI copy       | Buttons, labels, errors, empty states    | [`references/ui-ux-layering.md`](./references/ui-ux-layering.md) + bans below | Read or scaffold from [`templates/CONTENT.md`](./templates/CONTENT.md) |
| Markdown docs | READMEs, guides, specs, ADRs, changelogs | [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md)    | Read if present; skip scaffolding                                      |
| Code comments | Inline comments, JSDoc, TSDoc, `#` notes | [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md)    | Read if present; skip scaffolding                                      |

- **Does not own:** Visual layout, CSS tokens, colors, spacing, or typography scales. Keep `DESIGN.md` and visual UI/UX skill structure untouched.

## Universal Anti-Slop Core

Apply [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md) on every surface:

1. **Plain words:** Write at a 6th to 8th grade level. Prefer short, common verbs (`use`, `start`, `fix`, `save`, `run`) over formal synonyms.
2. **Zero AI punctuation tells:** Ban em-dashes (`—`), spaced en-dashes (`–`), double hyphens (`--`), and repeated exclamation marks (`!!`). Use periods, commas, colons, or parentheses.
3. **Cut inflated vocabulary and filler:** Remove AI clichés (`delve`, `elevate`, `seamless`, `leverage`, `robust`, `streamline`, `utilize`) and throat-clearing (`"In this section, we will"`, `"It is worth noting"`, `"Not just X, it's Y"`).
4. **Facts over hype:** Base every claim on verified code, docs, or `CONTENT.md`. Cut vague adjectives, unverified numbers, and fake cheerleading.
5. **Direct, scannable structure:** Use active voice and short sentences (target `<= 25` words). Front-load the answer, cut doc intros/outros, and explain _why_ in code comments instead of restating syntax.

## Procedure

### 1. Ground Facts for the Target Surface

- **UI copy:** Read repo-root `CONTENT.md` first. If missing, scan project files, ask 2 to 3 short questions only when core facts conflict, scaffold `CONTENT.md` from [`templates/CONTENT.md`](./templates/CONTENT.md), and confirm it before rewriting screens. Follow [`references/ui-ux-layering.md`](./references/ui-ux-layering.md) when pairing with `DESIGN.md` or visual UI/UX skills.
- **Markdown docs and code comments:** Read `CONTENT.md` if it already exists to keep product nouns consistent. Otherwise verify facts directly from surrounding code and docs without scaffolding `CONTENT.md`.

### 2. Rewrite with Universal and Surface Rules

- Apply the universal anti-slop core plus the matching surface rules in [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md).
- For Markdown docs, replace narrative filler with concrete commands, limits, lists, or tables.
- For code comments, delete syntax narration (`// Increment counter`) and filler docblock boilerplate; keep only non-obvious _why_ notes, invariants, and tradeoffs.

### 3. Lint and Report `Before | After | Why`

1. Run the bundled zero-dependency linter (auto-detects Markdown and extracts code comments on common source files):
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --file <path> [--content-md CONTENT.md] [--max-words 25]
   node <path-to-skill>/scripts/lint-copy.mjs --text "Your text here"
   ```
2. Fix every reported error. Never weaken a rule to silence a valid failure.
3. Summarize key rewrites concisely:

   | Surface | Before                                    | After                                      | Why                                   |
   | ------- | ----------------------------------------- | ------------------------------------------ | ------------------------------------- |
   | UI      | `Elevate your workspace`                  | `Create workspace`                         | Direct action verb, removes hype word |
   | Doc     | `In this section, we will delve into CLI` | `Run the CLI with --file to lint a file.`  | Cuts meta intro and inflated verb     |
   | Comment | `// Increment count by 1`                 | _(deleted; code already states `count++`)_ | Removes redundant syntax narration    |

## Quality Gates

- Zero em-dashes, spaced en-dashes, inflated vocabulary, or AI filler patterns remain.
- Every factual claim traces to verified code, docs, or `CONTENT.md`.
- `CONTENT.md` was read/scaffolded for UI copy; `DESIGN.md` and visual tokens remain untouched.
- `scripts/lint-copy.mjs` exits `0` on all edited text, Markdown docs, and source comments.
