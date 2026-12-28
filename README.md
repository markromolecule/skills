# markromolecule/skills

Public Agent Skills catalog installable via [`npx skills`](https://skills.sh).

## Install

Install all public skills from this repository:

```bash
npx skills@latest add markromolecule/skills
```

Install a single skill:

```bash
npx skills@latest add markromolecule/skills --skill shut-up-shakespeare
```

## Available Skills

| Skill                                                          | Tags                                                                              | Summary                                                                                                                                                      | Install                                                                   |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| [`shut-up-shakespeare`](./skills/shut-up-shakespeare/SKILL.md) | `engineering`, `writing`, `documentation`, `ui-ux`, `plain-language`, `anti-slop` | Plain, fact-based anti-slop writing skill for UI copy, Markdown docs, and code comments with optional `CONTENT.md` for UI copy and a zero-dependency linter. | `npx skills@latest add markromolecule/skills --skill shut-up-shakespeare` |

## Highlight: `shut-up-shakespeare`

Use `shut-up-shakespeare` standalone or on top of visual UI/UX skills (`ui-ux`, `apple-design`, `ui-ux-pro-max`, `frontend-design`):

- Strips LLM slop across UI microcopy, Markdown documentation, and code comments.
- Bans em-dashes, spaced en-dashes, inflated AI vocabulary, hype phrasing, and doc throat-clearing.
- Scaffolds a project-root `CONTENT.md` from [`templates/CONTENT.md`](./skills/shut-up-shakespeare/templates/CONTENT.md) for UI/product copy, while skipping scaffolding on docs and code comments.
- Includes a zero-dependency Node linter at [`scripts/lint-copy.mjs`](./skills/shut-up-shakespeare/scripts/lint-copy.mjs) that checks inline text, Markdown files, and source code comments:

```bash
node skills/shut-up-shakespeare/scripts/lint-copy.mjs --text "Save changes"
node skills/shut-up-shakespeare/scripts/lint-copy.mjs --file README.md
node skills/shut-up-shakespeare/scripts/lint-copy.mjs --file src/cache.ts
```

## Development & Verification

Requires Node.js >= 22.18 and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm typecheck
pnpm test
pnpm eval
```

## License

[MIT](./LICENSE)
