# Writing Rules (`R01` to `R28`)

Rule IDs are stable across versions and cited by [`../scripts/lint-copy.mjs`](../scripts/lint-copy.mjs) and other skills. A removed rule leaves a gap and never renumbers later rules.

## Pass 1: Mechanical Linter Rules

Errors (`R01` to `R08`) fail every run. Warnings (`R09` to `R12`) fail under `--strict`.

- `R01` (`no-em-dash`): Ban em-dashes (`—`), spaced en-dashes (`–`), and double hyphens (`--`). Use a period, comma, or colon.
- `R02` (`no-hype-exclamation`): Ban repeated exclamation marks (`!!`) and hype `!` on routine text.
- `R03` (`no-decorative-emoji`): Remove decorative emojis (`🚀`, `✨`, `🔥`). Legal and math symbols (`©`, `®`, `™`, `×`) are allowed.
- `R04` (`no-inflated-vocabulary`): Replace inflated AI words and corporate metaphors using the table below.
- `R05` (`no-ai-cadence`): Cut antithesis (`Not just X, but Y`, `Not only X, but also Y`, `More than just`), copula inflation (`serves/acts/stands as a`, `boasts`), sales openers (`In today's fast-paced world`, `Say goodbye to`), cute errors (`Oops!`), doc throat-clearing (`In this section`, `It is worth noting`, `Let's dive into`, `In conclusion`), and weak padding (`allows you to easily`, `designed to help you`, `ensures that your`).
- `R06` (`no-chatbot-filler`): Cut chatbot sign-offs (`I hope this helps`, `Let me know if`, `Feel free to`) and sycophancy openers (`Great question!`, `Certainly!`, `Absolutely!`).
- `R07` (`no-comment-narration`): Cut obvious code-comment narration (`Here we ...`, `This function handles ...`).
- `R08` (`project-ban-list`): Enforce `Project-Specific Bans` and honor `Allowed Domain Terms` from `CONTENT.md`.
- `R09` (`no-curly-quotes`): Use straight quotes (`"` and `'`), not curly quotes (`“`, `”`, `‘`, `’`).
- `R10` (`no-wordy-filler`): Replace wordy `in order to` with `to`.
- `R11` (`no-trailing-ing`): Cut trailing `-ing` filler clauses (`, highlighting`, `, ensuring`, `, demonstrating`, `, enabling`).
- `R12` (`long-sentence`): Keep sentences at or under 25 words with one idea per sentence.

## Pass 2: Self-Review Craft Rules

Check `R13` to `R28` manually after Pass 1 passes.

- `R13`: Run the deletion and project-swap test. Cut any line that adds no fact or could fit unchanged in another project's docs.
- `R14`: Trace every number, flag, and claim to code, docs, or `CONTENT.md`. Name the mechanism or number instead of how it feels.
- `R15`: Cut vague attribution (`experts say`, `industry standards`, `studies show`). Name the real source or delete the claim.
- `R16`: Cut forced groups of three (`fast, reliable, and scalable`). Keep only verified traits.
- `R17`: Cut generic endings (`Ready to get started?`, `Happy coding!`). End on the final fact or command.
- `R18`: Use one name per concept across screens, docs, and code (`Workspace`, never rotating `Hub` or `Space`).
- `R19`: Prefer concrete nouns over abstract metaphors (`substrate`, `wedge`, `vector`, `primitive`, `surface`, `scaffolding`, `ratchet`, verb `features`) unless literally technical.
- `R20`: Avoid fake `from X to Y` ranges unless `X` and `Y` sit on a real scale.
- `R21`: Avoid parentheses as dash substitutes. Use a period or comma, and keep parens for brief code or default notes.
- `R22`: Place a colon before a list or example only, not as a mid-sentence connector.
- `R23`: Do not bold every proper noun or acronym. Never write a bold label that repeats its line (`**Speed:** Speed improved`).
- `R24`: Use sentence case for prose headings.
- `R25`: Use at most one hedge (`may`). Cut stacked hedges (`might potentially`, `could possibly`, `arguably`).
- `R26`: Write in active voice and name the actor. Cut weak adverbs (`dramatically`, `significantly`, `truly`, `simply`) and state the number.
- `R27`: Use literal phrasing over metaphors, aphorisms, or personified code.
- `R28`: Write whole sentences with articles and verbs. Spell out shorthand arrows (`->`, `→`) and unclear abbreviations in prose.

## Banned Word Replacements (`R04`)

List literal product names (such as `Harness`) under `Allowed Domain Terms` in `CONTENT.md`.

| Avoid              | Use Instead      | Avoid              | Use Instead        |
| ------------------ | ---------------- | ------------------ | ------------------ |
| `additionally`     | also             | `leverage`         | use                |
| `ameliorate`       | improve, fix     | `next-generation`  | new                |
| `ascertain`        | check, find out  | `nexus`            | link               |
| `bespoke`          | custom           | `north star`       | goal               |
| `best-in-class`    | strong           | `orchestrate`      | run, coordinate    |
| `cognizant`        | aware            | `paradigm`         | model, approach    |
| `commence`         | start, begin     | `pivotal`          | important          |
| `crucial`          | important        | `powerful`         | capable            |
| `curate`           | pick, choose     | `realm`            | area, field        |
| `cutting-edge`     | new, modern      | `revolutionize`    | change, improve    |
| `delve`            | check, look into | `robust`           | reliable, strong   |
| `effortless`       | simple, fast     | `seamless`         | smooth, direct     |
| `elevate`          | improve, raise   | `showcase`         | show               |
| `empower`          | help, let        | `spearhead`        | lead               |
| `endeavor`         | try              | `state-of-the-art` | modern             |
| `enhance`          | improve          | `streamline`       | simplify, speed up |
| `facilitate`       | help, run        | `supercharge`      | speed up           |
| `flywheel`         | loop             | `synergy`          | teamwork           |
| `foster`           | support          | `tapestry`         | mix, set           |
| `game-changing`    | useful, major    | `testament`        | proof              |
| `groundbreaking`   | new              | `underscore`       | show               |
| `harness`          | use              | `unlock`           | open, get, enable  |
| `holistic`         | full, complete   | `utilize`          | use                |
| `industry-leading` | proven           | `vibrant`          | active             |
| `landscape`        | market, area     | `world-class`      | strong             |
