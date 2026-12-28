---
name: shut-up-shakespeare
description: Write and audit UI text in plain, simple, fact-based words. Avoids em-dashes, inflated AI vocabulary, and hype fluff. Layers onto existing UI/UX design skills and manages a repo-root CONTENT.md copy reference.
tags: [engineering, ui-ux, copywriting, plain-language, microcopy]
---

# Shut Up Shakespeare

Write UI text like a clear human, not a dramatic poet or a hype brochure. Every word on screen must be simple, direct, and backed by real product facts.

## Role & Boundaries

- **Owns:** All user-facing UI strings (headings, buttons, labels, helper text, placeholders, empty states, error messages, tooltips, dialogs, onboarding).
- **Does not own:** Layout grids, colors, spacing, typography scales, or motion. Visual UI/UX skills keep full control over styling and layout.

## Modular References (Load on Demand)

| File                                                                       | Purpose                                                                                                         |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md) | Punctuation bans, inflated-word replacement table, banned AI phrases, fact rules, and UI slot word budgets      |
| [`references/ui-ux-layering.md`](./references/ui-ux-layering.md)           | How to layer onto `ui-ux`, `apple-design`, `ui-ux-pro-max`, `frontend-design`, `DESIGN.md`, or standalone tasks |
| [`templates/CONTENT.md`](./templates/CONTENT.md)                           | Repo-root copy reference template for consumer projects                                                         |
| [`scripts/lint-copy.mjs`](./scripts/lint-copy.mjs)                         | Zero-dependency Node CLI to check UI text before shipping                                                       |

## Procedure

### 1. Read or Create Repo-Root `CONTENT.md` First

1. Check for `CONTENT.md` at the consumer project root before writing or editing UI text.
2. If `CONTENT.md` exists, read it first and follow its verified product facts, domain glossary, slot budgets, and ban list.
3. If `CONTENT.md` is missing:
   - Scan existing project files (`README.md`, `package.json`, routes, components, and `DESIGN.md` if present) to gather real product facts and exact domain nouns.
   - Ask 2 to 3 short questions only if core facts, audience, or product terms are missing or conflict. Wait for user answers before guessing.
   - Create repo-root `CONTENT.md` from [`templates/CONTENT.md`](./templates/CONTENT.md) and confirm it with the user before rewriting screens.

### 2. Layer Cleanly onto Visual UI/UX Skills

- Follow [`references/ui-ux-layering.md`](./references/ui-ux-layering.md).
- If `DESIGN.md` exists, read it to respect layout density and label length limits. Do not modify CSS tokens, spacing, or component layout structure.
- When paired with any UI/UX skill, run `shut-up-shakespeare` as the final pass over every visible string.

### 3. Apply the Strict Plain-English Floor

Follow [`references/copy-rules-and-bans.md`](./references/copy-rules-and-bans.md) on every string:

1. **Plain, everyday words:** Write at a 6th to 8th grade reading level. Prefer short, common words (`use`, `start`, `fix`, `save`, `help`) over formal or fancy synonyms.
2. **No em-dashes:** Never use em-dashes (`—`), spaced en-dashes (`–`), or double hyphens (`--`) as sentence breaks. Use periods, commas, colons, or parentheses instead.
3. **No deep or inflated vocabulary:** Cut dramatic words and AI clichés (`delve`, `elevate`, `seamless`, `empower`, `leverage`, `orchestrate`, `robust`, `streamline`, `unlock`, `effortless`, `tapestry`, `utilize`).
4. **Facts over hype:** Base every statement on verifiable behavior from `CONTENT.md` or code. Remove vague marketing claims, unverified numbers, and fake cheerleading.
5. **Active voice and slot limits:** State who does what. Keep buttons to 1 to 3 words, headings under 6 words, and errors to what happened plus the next step.

### 4. Lint and Report `Before | After | Why`

1. Run the bundled zero-dependency linter (no install needed) on edited copy or extracted UI strings:
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --file <path> --content-md CONTENT.md
   ```
   Or check inline text directly:
   ```bash
   node <path-to-skill>/scripts/lint-copy.mjs --text "Your UI copy here"
   ```
2. Fix every error reported by `lint-copy.mjs`. Never weaken a rule to silence a valid failure.
3. Present rewrites in a concise table:

   | Slot   | Before                   | After              | Why                                   |
   | ------ | ------------------------ | ------------------ | ------------------------------------- |
   | Button | `Elevate your workspace` | `Create workspace` | Direct action verb, removes hype word |

## Quality Gates

- Repo-root `CONTENT.md` exists (or was created from `templates/CONTENT.md`) and was read before writing copy.
- Zero em-dashes, spaced en-dashes, inflated vocabulary, or banned AI cadence phrases remain.
- Every factual claim traces to `CONTENT.md` or actual product behavior.
- Visual layout and `DESIGN.md` tokens remain untouched when layering on a UI/UX skill.
- `scripts/lint-copy.mjs` exits `0` on all authored or rewritten UI copy.
