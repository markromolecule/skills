# Layering `shut-up-shakespeare` onto UI/UX Skills

`shut-up-shakespeare` is a skill-agnostic copy layer. It pairs with any visual design skill (`ui-ux`, `apple-design`, `ui-ux-pro-max`, `frontend-design`, or custom design systems) without coupling to one framework.

## 1. Ownership Split

| Layer                 | Companion File           | Owns                                                                                                      | Must Not Alter                                                  |
| --------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Visual UI/UX Skill    | `DESIGN.md` (if present) | Layout grammar, spacing, colors, typography scale, motion, component hierarchy                            | Verified domain nouns or factual claims in `CONTENT.md`         |
| `shut-up-shakespeare` | `CONTENT.md`             | Headings, CTAs, nav labels, form labels, helper text, empty states, errors, dialogs, tooltips, onboarding | CSS classes, design tokens, grid layout, or component structure |

## 2. Layered Execution Flow

Use this order when designing or building a UI screen with another UI/UX skill:

1. **Visual pass first:** Let the visual skill define layout structure, component hierarchy, and `DESIGN.md` tokens.
2. **Load `CONTENT.md` (and `DESIGN.md` if present):** Read `CONTENT.md` for product facts and terminology. Read `DESIGN.md` only to check tight space limits (compact nav bars, small buttons, table headers).
3. **Copy pass second:** Replace placeholder copy, marketing fluff, em-dashes, and vague buttons with plain, fact-based UI strings.
4. **Lint and report:** Run `scripts/lint-copy.mjs` against edited strings or files and report changes in a `Before | After | Why` table.

## 3. Standalone Flow (No Visual Skill)

When no visual skill or `DESIGN.md` exists:

1. Check for repo-root `CONTENT.md` (or scaffold it from `templates/CONTENT.md` using existing repo facts).
2. Audit or write UI copy directly in components, locale JSON files, or markdown drafts.
3. Run `scripts/lint-copy.mjs` and output the `Before | After | Why` table.

## 4. Conflict Resolution Rules

- **Tight visual slot vs. long text:** Shorten the words. Never widen a button, break a single-line nav bar, or add extra cards to fit wordy copy.
- **Mockup placeholder nouns vs. `CONTENT.md`:** Always use the exact noun from `CONTENT.md` (for example, `Workspace` instead of a mockup's `Dashboard Hub`).
- **Missing facts in UI mockups:** Never invent fake metrics, testimonials, or feature promises to fill hero sections. Ask the user or mark the fact as `[TODO: confirm fact in CONTENT.md]`.
