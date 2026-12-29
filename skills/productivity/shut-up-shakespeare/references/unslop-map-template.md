---
title: Unslop Audit Map
status: active # active | archived
updated: YYYY-MM-DD
copy_skill: shut-up-shakespeare
content_reference: ./CONTENT.md # optional; remove if unused
design_reference: ./DESIGN.md # optional; remove if unused
---

# UNSLOP-MAP.md: `<Project or Feature>`

Pointer index for multi-file copy audits. Keep this file under 60 lines and skip it on single-file edits.

Store UI terms and bans in `./CONTENT.md` and visual layout rules in `./DESIGN.md`. Do not duplicate their tables here.

## 1. Audited Surfaces

| Surface       | Path or Glob          | Status  | Last Lint  |
| ------------- | --------------------- | ------- | ---------- |
| UI copy       | `src/components/**`   | `clean` | YYYY-MM-DD |
| Markdown docs | `README.md`, `docs/*` | `clean` | YYYY-MM-DD |
| Code comments | `src/**/*.ts`         | `clean` | YYYY-MM-DD |

## 2. Verified Fact Pointers

Trace numbers, limits, flags, and claims to code or docs instead of repeating full explanations.

| Topic        | Verified Fact                      | Source (`path:line`) |
| ------------ | ---------------------------------- | -------------------- |
| `<limit>`    | `<exact size, timeout, or count>`  | `<path:line>`        |
| `<behavior>` | `<exact flag, default, or output>` | `<path:line>`        |

## 3. Exempt Paths

Files intentionally skipped by `lint-copy.mjs`:

- `<legal copy, vendor quotes, or test fixtures with brief reason>`
