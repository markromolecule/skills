# markromolecule/skills

Public Agent Skills catalog organized under `skills/<category>/<skill>/` and installable via [`npx skills`](https://skills.sh).

## Install

Install all skills:

```bash
npx skills@latest add markromolecule/skills
```

Install one skill:

```bash
npx skills@latest add markromolecule/skills --skill shut-up-shakespeare
```

## Available Skills

| Category       | Skill                                                                       | Tags                                                                              | Summary                                                                                                      | Install                                                                   |
| -------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `productivity` | [`shut-up-shakespeare`](./skills/productivity/shut-up-shakespeare/SKILL.md) | `engineering`, `writing`, `documentation`, `ui-ux`, `plain-language`, `anti-slop` | Plain, fact-based writing skill for UI copy, Markdown docs, and code comments with a zero-dependency linter. | `npx skills@latest add markromolecule/skills --skill shut-up-shakespeare` |

## Highlight: `shut-up-shakespeare`

Use `shut-up-shakespeare` standalone or on top of visual UI/UX skills (`ui-ux`, `apple-design`, `frontend-design`):

- Strips AI filler across UI copy, Markdown docs, and code comments using [`references/rules.md`](./skills/productivity/shut-up-shakespeare/references/rules.md).
- Bans em-dashes, spaced en-dashes, inflated vocabulary, hype phrasing, and doc throat-clearing.
- Creates a repo-root `CONTENT.md` from [`references/content-template.md`](./skills/productivity/shut-up-shakespeare/references/content-template.md) for UI copy, while skipping scaffolding on docs and comments.
- Optionally tracks multi-file audits in `UNSLOP-MAP.md` using [`references/unslop-map-template.md`](./skills/productivity/shut-up-shakespeare/references/unslop-map-template.md).
- Includes a zero-dependency Node linter at [`scripts/lint-copy.mjs`](./skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs):

```bash
node skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs --text "Save changes"
node skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs --file README.md
node skills/productivity/shut-up-shakespeare/scripts/lint-copy.mjs --file src/cache.ts
```

## Development and Verification

Requires Node.js >= 22.18 and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm typecheck
pnpm test
pnpm eval
```

Run optional local with-skill vs. without-skill LLM evals against any OpenAI-compatible endpoint (reports save to `evals/results/`):

```bash
pnpm eval:llm --dry-run
EVAL_API_KEY=... EVAL_MODEL=gpt-4o-mini pnpm eval:llm
```

## License

[MIT](./LICENSE)
