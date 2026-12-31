# Surface Rules

Per-surface limits and workflow rules for `shut-up-shakespeare`. Read alongside [`rules.md`](./rules.md).

## UI Copy Budgets

| Slot            | Limit             | Example                                                             |
| --------------- | ----------------- | ------------------------------------------------------------------- |
| Button / CTA    | 1 to 3 words      | `Save changes`, `Delete project`                                    |
| Title / Heading | 2 to 6 words      | `Billing settings`, `API keys`                                      |
| Form label      | 1 to 3 words      | `Work email`                                                        |
| Helper text     | <= 14 words       | `Use at least 12 characters.`                                       |
| Empty state     | 1 fact + 1 action | `No invoices yet. Create your first invoice.`                       |
| Error message   | <= 20 words       | `Could not save changes. Check your connection and try again.`      |
| Confirm dialog  | <= 25 words       | `Delete "Acme"? This removes all 14 projects and cannot be undone.` |

## UI/UX Skill Layering

- Run the visual UI/UX pass (`ui-ux`, `apple-design`, `frontend-design`, `DESIGN.md`) first, then run `shut-up-shakespeare` on visible strings.
- Never alter CSS classes, spacing, grids, or `DESIGN.md` tokens.
- Shorten words to fit tight slots instead of widening buttons or nav bars.
- Replace mockup placeholder nouns with exact terms from `CONTENT.md`.
- State what failed and the next step in error text without blaming the user.
- Never invent metrics or testimonials. Ask the user or add `[TODO: confirm in CONTENT.md]`.

## Markdown Docs

1. Start with what the tool does, how to run it, or the decision made.
2. Delete meta-narration and summary paragraphs that repeat the page.
3. Use short paragraphs (1 to 3 lines), bullet lists, tables, and runnable commands.
4. State exact flags, paths, exit codes, and version requirements.
5. Keep sentences at or under 25 words. Override with `--max-words` only when technical precision demands it.

## Code Comments

1. Explain why, not what. Note invariants, edge cases, external quirks, or tradeoffs that code cannot show.
2. Delete syntax narration (`// Increment counter`) and filler (`// Here we check input`).
3. Skip boilerplate JSDoc that repeats parameter names or TypeScript types.
4. Write 1 or 2 short sentences right above the tricky line.
5. Keep `@ts-expect-error`, `eslint-disable`, `noqa`, and `nolint` directives concise. `lint-copy.mjs` skips them automatically.
