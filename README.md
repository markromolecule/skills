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

| Skill                                                          | Tags                                                                 | Summary                                                                                                                                                               | Install                                                                   |
| -------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`shut-up-shakespeare`](./skills/shut-up-shakespeare/SKILL.md) | `engineering`, `ui-ux`, `copywriting`, `plain-language`, `microcopy` | Plain, fact-based UI copywriting layer that avoids em-dashes and inflated AI vocabulary, scaffolds repo-root `CONTENT.md`, and bundles a zero-dependency copy linter. | `npx skills@latest add markromolecule/skills --skill shut-up-shakespeare` |

## Highlight: `shut-up-shakespeare`

Use `shut-up-shakespeare` standalone or on top of visual UI/UX skills (`ui-ux`, `apple-design`, `ui-ux-pro-max`, `frontend-design`):

- Enforces plain, everyday English grounded in verified product facts.
- Bans em-dashes, spaced en-dashes, inflated AI vocabulary, and hype phrasing.
- Scaffolds a project-root `CONTENT.md` from [`templates/CONTENT.md`](./skills/shut-up-shakespeare/templates/CONTENT.md) for product facts, exact domain nouns, slot budgets, and allowlisted terms.
- Includes a zero-dependency Node linter at [`scripts/lint-copy.mjs`](./skills/shut-up-shakespeare/scripts/lint-copy.mjs):

```bash
node skills/shut-up-shakespeare/scripts/lint-copy.mjs --text "Save changes"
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
