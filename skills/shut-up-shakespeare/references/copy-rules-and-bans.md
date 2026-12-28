# Copy Rules, Bans, and UI Slot Budgets

Concrete standards enforced by `shut-up-shakespeare` and verified by [`../scripts/lint-copy.mjs`](../scripts/lint-copy.mjs).

## 1. Hard Punctuation Bans

| Banned Pattern                    | Why It Fails                                         | Use Instead                                                           |
| --------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Em-dash (`—`)                     | Heavy AI tell and breaks scanning in short UI blocks | Period (`.`), comma (`,`), colon (`:`), or parentheses                |
| Spaced en-dash (`–`)              | Same sentence-break crutch disguised as an en-dash   | Period, comma, or colon (unspaced numeric ranges like `1–5` are fine) |
| Double-hyphen dash (`--`)         | ASCII em-dash substitute                             | Period, comma, or colon                                               |
| Repeated exclamation marks (`!!`) | Sounds spammy and unprofessional                     | Period                                                                |
| Hype exclamations on routine UI   | Buttons, labels, and errors do not need cheerleading | Period or no punctuation on labels                                    |

## 2. Inflated and AI-Cliché Vocabulary (Ban List)

Replace deep, formal, or overused AI words with plain everyday equivalents.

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

Note: If a banned word is a literal product or domain noun (for example, a tool named "Harness"), add it under `Allowed Domain Terms` in repo-root `CONTENT.md`.

## 3. Banned AI Cadence and Filler Patterns

Cut these recognizable AI phrasing habits immediately:

- **Antithesis hype:** `"Not just X, it's Y"`, `"It's not about X, it's about Y"`, `"More than just X"`.
- **Generic openers:** `"In today's fast-paced world"`, `"Whether you're a ... or ..."`, `"Ready to take your ... to the next level"`, `"Say goodbye to ..."`.
- **Fake apology or cute errors:** `"Oops! Something went wrong!"`, `"Whoops!"`, `"We're so excited to..."`.

## 4. Fact-Based Writing Rules

1. **Trace every claim:** Only describe features, limits, timings, or counts confirmed in `CONTENT.md` or the codebase.
2. **Name concrete outcomes:** Write `"Exports CSV files up to 50 MB"` instead of `"Powerful data export capabilities"`.
3. **One term per concept:** Match the exact nouns in `CONTENT.md` (do not mix `Workspace`, `Space`, and `Hub` for the same object).
4. **No blame in errors:** State what failed and what the user can do next (`"Password must be at least 8 characters."`, not `"You entered an invalid password."`).

## 5. UI Microcopy Slot Budgets

| UI Slot              | Word Budget              | Rule                                       | Good Example                                                        |
| -------------------- | ------------------------ | ------------------------------------------ | ------------------------------------------------------------------- |
| Primary Button / CTA | 1 to 3 words             | Verb + object                              | `Save changes`                                                      |
| Destructive Button   | 1 to 3 words             | Exact action verb (never `OK` or `Submit`) | `Delete project`                                                    |
| Page Title           | 2 to 5 words             | Plain noun or short task                   | `Billing settings`                                                  |
| Section Heading      | 2 to 6 words             | Direct topic, no pun                       | `API keys`                                                          |
| Form Label           | 1 to 3 words             | Clear noun                                 | `Work email`                                                        |
| Helper Text          | 1 sentence (<= 14 words) | Format or rule fact                        | `Use at least 12 characters.`                                       |
| Empty State          | 1 fact + 1 button        | State what is missing and next step        | `No invoices yet. Create your first invoice.`                       |
| Error Message        | <= 20 words              | What happened + how to fix                 | `Could not save changes. Check your connection and try again.`      |
| Confirm Dialog       | <= 25 words              | State exact consequence                    | `Delete "Acme"? This removes all 14 projects and cannot be undone.` |
