# markromolecule/skills

Public Agent Skills catalog organized under `skills/<category>/<skill-name>/` and installable via [`npx skills`](https://skills.sh).

## Install

Install every skill in the catalog:

```bash
npx skills@latest add markromolecule/skills
```

List available skills or install one skill:

```bash
npx skills@latest add markromolecule/skills --list
npx skills@latest add markromolecule/skills --skill <skill-name>
```

Update installed skills:

```bash
npx skills@latest update
```

## Available Skills

Open any skill's `SKILL.md` for usage, rules, and bundled scripts.

| Category       | Skill                                                                       | Tags                                                                              | Summary                                                                                                      | Install                                                                   |
| -------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `productivity` | [`shut-up-shakespeare`](./skills/productivity/shut-up-shakespeare/SKILL.md) | `engineering`, `writing`, `documentation`, `ui-ux`, `plain-language`, `anti-slop` | Plain, fact-based writing skill for UI copy, Markdown docs, and code comments with a zero-dependency linter. | `npx skills@latest add markromolecule/skills --skill shut-up-shakespeare` |

## Adding a Skill

1. Create `skills/<category>/<skill-name>/SKILL.md` using kebab-case names (`references/` and `scripts/` are optional).
2. Add YAML frontmatter (`name`, `description` 40 to 1024 chars, `tags`). Keep `SKILL.md` `<= 80` lines and `references/*.md` `<= 120` lines.
3. Register the skill in the **Available Skills** table with its `./skills/<category>/<skill-name>/SKILL.md` link and `--skill <skill-name>` install command.
4. Add deterministic evals under `evals/<skill-name>/` and run the verification suite below.

## Development and Verification

Requires Node.js >= 22.18 and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm typecheck
pnpm test
pnpm eval
```

Run optional local LLM behavioral evals against any OpenAI-compatible endpoint (reports save to `evals/results/`):

```bash
pnpm eval:llm --dry-run
EVAL_API_KEY=... EVAL_MODEL=gpt-4o-mini pnpm eval:llm
```

## License

[MIT](./LICENSE)
