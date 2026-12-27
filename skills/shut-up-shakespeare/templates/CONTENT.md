---
title: Content & UI Copy Reference
status: draft # draft | approved
updated: YYYY-MM-DD
copy_skill: shut-up-shakespeare
design_reference: ./DESIGN.md # optional; remove if unused
---

# CONTENT.md: `<Product Name>`

Single source of truth for plain, fact-based UI copy. Read this file before writing or editing any visible UI text.

## 1. Product Facts (Verified Sources Only)

| Topic                 | Verified Fact                                                      | Source (`path:line` or URL) |
| --------------------- | ------------------------------------------------------------------ | --------------------------- |
| What it does          | `<1 plain sentence describing real product behavior>`              | `README.md:1`               |
| Primary user          | `<who uses this product and their main task>`                      | `<source>`                  |
| Hard limits / pricing | `<real file size, rate limit, seat count, or plan fact>`           | `<source>`                  |
| Claims not allowed    | `<unverified claims, hype metrics, or future features to exclude>` | `policy`                    |

## 2. Domain Glossary (Exact Nouns & Verbs)

Use one word per concept across every screen.

| Concept               | Preferred Term | Do Not Use                        |
| --------------------- | -------------- | --------------------------------- |
| `<account container>` | `Workspace`    | `Hub`, `Realm`, `Space`           |
| `<save action>`       | `Save changes` | `Persist`, `Commit updates`       |
| `<delete action>`     | `Delete`       | `Purge`, `Nuke`, `Remove forever` |

## 3. Plain-English Rules & Slot Budgets

- **Reading level:** 6th to 8th grade plain English, active voice, short sentences (under 20 words where possible).
- **Primary buttons:** 1 to 3 words (`Verb + Noun`, e.g. `Create key`).
- **Headings:** 2 to 6 words, direct topic.
- **Helper text:** 1 sentence (max 14 words).
- **Empty states:** 1 plain fact sentence plus 1 clear action button.
- **Error messages:** State what failed and how to fix it (max 20 words, no blame, no `"Oops!"`).
- **Confirm dialogs:** Name the exact consequence and match the destructive verb on the confirm button.

## 4. Ban List & Allowed Exceptions

Inherits all hard bans from `shut-up-shakespeare` (no em-dashes, no spaced en-dashes, no inflated AI vocabulary, no hype filler).

### Project-Specific Bans

- `<word or phrase to ban in this repo>`

### Allowed Domain Terms

Terms listed in backticks below are literal product or technical nouns exempted from `lint-copy.mjs`:

- `<example-literal-noun>`

## 5. Approved UI Copy Examples

| Slot         | Bad Copy                                            | Approved Copy                                               | Why                            |
| ------------ | --------------------------------------------------- | ----------------------------------------------------------- | ------------------------------ |
| Hero heading | `Elevate your team's seamless workflow`             | `Track team tasks in one list`                              | Plain, concrete product fact   |
| Empty state  | `Nothing to see here yet! Unlock productivity now.` | `No tasks yet. Add your first task.`                        | Factual, calm, clear next step |
| Error banner | `Oops! We encountered an unexpected snag.`          | `Could not save task. Check your connection and try again.` | Explains failure and recovery  |
