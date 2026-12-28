# Writing Rules and Bans

Rules enforced by `shut-up-shakespeare` and checked by [`../scripts/lint-copy.mjs`](../scripts/lint-copy.mjs).

## 1. Punctuation

| Banned                            | Use Instead                                                  |
| --------------------------------- | ------------------------------------------------------------ |
| Em-dash (`—`)                     | Period (`.`), comma (`,`), colon (`:`), or parens            |
| Spaced en-dash (`–`)              | Period, comma, or colon (numeric ranges like `1–5` are fine) |
| Double hyphen (`--`)              | Period, comma, or colon                                      |
| Repeated exclamation marks (`!!`) | Period                                                       |
| Hype `!` on routine text          | Period or no punctuation on labels                           |

## 2. Banned Words

Replace inflated or AI-cliché words with everyday equivalents.

| Avoid           | Use Instead      | Avoid           | Use Instead        |
| --------------- | ---------------- | --------------- | ------------------ |
| `ameliorate`    | improve, fix     | `leverage`      | use                |
| `ascertain`     | check, find out  | `orchestrate`   | run, coordinate    |
| `bespoke`       | custom           | `paradigm`      | model, approach    |
| `cognizant`     | aware            | `realm`         | area, field        |
| `commence`      | start, begin     | `revolutionize` | change, improve    |
| `curate`        | pick, choose     | `robust`        | reliable, strong   |
| `cutting-edge`  | new, modern      | `seamless`      | smooth, direct     |
| `delve`         | look into, check | `spearhead`     | lead               |
| `effortless`    | simple, fast     | `streamline`    | simplify, speed up |
| `elevate`       | improve, raise   | `supercharge`   | speed up           |
| `empower`       | help, let        | `synergy`       | teamwork           |
| `endeavor`      | try              | `tapestry`      | mix, set           |
| `facilitate`    | help, run        | `unlock`        | open, get, enable  |
| `game-changing` | useful, major    | `utilize`       | use                |
| `harness`       | use              | `holistic`      | full, complete     |

If a banned word is a literal product name (such as `Harness`), list it under `Allowed Domain Terms` in `CONTENT.md`.

## 3. Banned AI Filler

Cut these phrases on sight:

- **Antithesis hype:** `Not just X, it's Y`, `It's not about X, it's about Y`, `More than just X`.
- **Sales openers:** `In today's fast-paced world`, `take your ... to the next level`, `Say goodbye to`.
- **Cute errors:** `Oops!`, `Whoops!`, `We're so excited to`.
- **Doc throat-clearing:** `In this section, we will`, `It is worth noting`, `It's important to note`, `It should be noted`, `Let's dive into`, `Let's explore`.
- **Wrap-ups and padding:** `In conclusion`, `To summarize`, `serves as a`, `acts as a`, `comprehensive guide`, `plays a crucial role`.
- **Weak filler:** `allows you to easily`, `designed to help you`, `ensures that your`, `in order to` (use `to`).
- **Comment narration:** `Here we ...`, `This function handles ...`, `This method returns ...`.

## 4. Facts and Clarity

1. **Trace every claim:** State only limits, flags, or behaviors verified in code, docs, or `CONTENT.md`.
2. **Give concrete facts:** Write `Exports CSV files up to 50 MB`, never `Powerful data export capabilities`.
3. **One noun per concept:** Keep names consistent across screens, docs, and code (do not mix `Workspace`, `Space`, and `Hub`).
4. **No blame in errors:** State what failed and the next step (`Password must be at least 8 characters.`).
5. **Pass the deletion test:** If cutting a sentence loses no fact, limit, or _why_, delete it.

## 5. Surface Rules

### UI Copy Budgets

| Slot            | Limit             | Example                                                             |
| --------------- | ----------------- | ------------------------------------------------------------------- |
| Button / CTA    | 1 to 3 words      | `Save changes`, `Delete project`                                    |
| Title / Heading | 2 to 6 words      | `Billing settings`, `API keys`                                      |
| Form label      | 1 to 3 words      | `Work email`                                                        |
| Helper text     | <= 14 words       | `Use at least 12 characters.`                                       |
| Empty state     | 1 fact + 1 action | `No invoices yet. Create your first invoice.`                       |
| Error message   | <= 20 words       | `Could not save changes. Check your connection and try again.`      |
| Confirm dialog  | <= 25 words       | `Delete "Acme"? This removes all 14 projects and cannot be undone.` |

### UI/UX Skill Layering

- Run the visual UI/UX pass (`ui-ux`, `apple-design`, `frontend-design`, `DESIGN.md`) first, then run `shut-up-shakespeare` on visible strings.
- Never alter CSS classes, spacing, grids, or `DESIGN.md` tokens.
- Shorten words to fit tight slots instead of widening buttons or nav bars.
- Replace mockup placeholder nouns with exact terms from `CONTENT.md`.
- Never invent fake metrics or testimonials; ask the user or add `[TODO: confirm in CONTENT.md]`.

### Markdown Docs

1. **Start with the point:** Open with what the tool does, how to run it, or the decision made.
2. **Cut intros and outros:** Delete meta-narration and summary paragraphs that repeat the page.
3. **Make it scannable:** Use short paragraphs (1 to 3 lines), bullet lists, tables, and runnable commands.
4. **State exact defaults:** Include real flags, paths, exit codes, and version requirements.
5. **Keep sentences short:** Aim for `<= 25` words (override with `--max-words` only when technical precision demands it).

### Code Comments

1. **Explain why, not what:** Note invariants, edge cases, external quirks, or tradeoffs that code cannot show.
2. **Delete syntax narration:** Cut obvious notes (`// Increment counter`) and filler (`// Here we check input`).
3. **Skip boilerplate JSDoc:** Do not repeat parameter names or TypeScript types; note only non-obvious contracts or errors.
4. **Keep it brief:** Write 1 or 2 short sentences right above the tricky line.
5. **Keep directives factual:** Leave `@ts-expect-error`, `eslint-disable`, `noqa`, and `nolint` lines concise; `lint-copy.mjs` skips them automatically.
