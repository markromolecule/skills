---
title: UI Copy Reference
status: draft # draft | approved
updated: YYYY-MM-DD
copy_skill: shut-up-shakespeare
design_reference: ./DESIGN.md # optional; remove if unused
---

# CONTENT.md: `<Product Name>`

Verified facts and domain terms for UI copy. Read this file before writing or editing visible UI text.

## 1. Product Facts

| Topic              | Verified Fact                                               | Source (`path:line` or URL) |
| ------------------ | ----------------------------------------------------------- | --------------------------- |
| What it does       | `<1 plain sentence stating real product behavior>`          | `README.md:1`               |
| Primary user       | `<who uses this product and their main task>`               | `<source>`                  |
| Limits and pricing | `<real file size, rate limit, seat count, or plan fact>`    | `<source>`                  |
| Disallowed claims  | `<unverified metrics, hype claims, or unreleased features>` | `policy`                    |

## 2. Domain Glossary

Use one word per concept across every screen.

| Concept               | Preferred Term | Do Not Use                        |
| --------------------- | -------------- | --------------------------------- |
| `<account container>` | `Workspace`    | `Hub`, `Realm`, `Space`           |
| `<save action>`       | `Save changes` | `Persist`, `Commit updates`       |
| `<delete action>`     | `Delete`       | `Purge`, `Nuke`, `Remove forever` |

## 3. Project Bans and Exceptions

Follows all bans and UI slot budgets from `shut-up-shakespeare`.

### Project-Specific Bans

- `<word or phrase to ban in this repo>`

### Allowed Domain Terms

Backticked terms below are literal product or technical nouns skipped by `lint-copy.mjs`:

- `<example-literal-noun>`

## 4. Approved UI Examples

| Slot         | Bad Copy                                            | Approved Copy                                               |
| ------------ | --------------------------------------------------- | ----------------------------------------------------------- |
| Hero heading | `Elevate your team's seamless workflow`             | `Track team tasks in one list`                              |
| Empty state  | `Nothing to see here yet! Unlock productivity now.` | `No tasks yet. Add your first task.`                        |
| Error banner | `Oops! We encountered an unexpected snag.`          | `Could not save task. Check your connection and try again.` |
