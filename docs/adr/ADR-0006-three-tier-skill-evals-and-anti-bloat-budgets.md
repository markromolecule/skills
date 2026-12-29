---
id: ADR-0006
title: Three-Tier Skill Evaluation and Mechanical Anti-Bloat Budgets
date: 2026-12-28
status: accepted
owner: architect-agent
featureContext: ../context/production-skill-quality-2026-12-28/CONTEXT.md
---

# ADR-0006: Three-Tier Skill Evaluation and Mechanical Anti-Bloat Budgets

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `ADR-0002` established deterministic Tier-1 linting and fixture evals, but leaves three production-readiness gaps: (1) no mechanical cap preventing `SKILL.md` or `references/` from bloating across future PRs, (2) hardcoded single-skill assumptions in `catalog-contract.test.ts` and `ci.yml`, and (3) no trigger-routing checks or with-skill vs. without-skill LLM behavioral benchmark.
- **Constraints:** PR CI must remain 100% deterministic, zero-cost, and secret-free (`ADR-0002`); zero new runtime/SDK npm dependencies; Node >= 22.18 native TypeScript execution (`erasableSyntaxOnly: true`); reports written only to gitignored `evals/results/`.
- **Success Condition:** PR CI deterministically enforces anti-bloat budgets, multi-skill discovery, and Tier-2 trigger contracts, while maintainers can run opt-in Tier-3 LLM benchmarks locally against any OpenAI-compatible endpoint.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                             | How It Works                                                                                                                                                                                                                                                      | Pros                                                                                                                  | Cons / Risks                                                                                                    | Best When                                                                           |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **A. 3-Tier Evals (Deterministic T1+T2 in CI + zero-dep `fetch` T3 local runner)** | Enforce `SKILL.md <= 80` / `references/*.md <= 120` caps & generic multi-skill CI discovery (T1), validate `prompts.json` trigger/rubric contracts (T2), and run opt-in baseline-vs-skill LLM evals locally via native `fetch` to any OpenAI-compatible API (T3). | Zero new npm deps; PR CI stays free/deterministic; works with OpenAI, OpenRouter, Vercel AI Gateway, or local Ollama. | Tier-3 behavioral benchmarks run manually/locally rather than blocking every PR.                                | Open-source skill catalogs balancing zero-flake PR CI with real behavioral proof.   |
| **B. Declarative prompts only (no Tier-3 runner script)**                          | Store `prompts.json` and validate schema in `pnpm eval`, relying on manual copy-paste into coding agents for behavioral checks.                                                                                                                                   | Zero runner code to maintain.                                                                                         | Manual benchmarks are tedious, inconsistent, and lack repeatable baseline-vs-skill diff reports.                | Small personal prompt libraries without repeatable release benchmarks.              |
| **C. SDK-backed GitHub Actions LLM eval workflow**                                 | Install `@anthropic-ai/sdk` or `openai` and trigger live LLM benchmarks from `workflow_dispatch` CI jobs using repo secrets.                                                                                                                                      | Centralized cloud runs with CI artifact logs.                                                                         | Adds third-party SDK churn, ties runner to one vendor, and requires secret provisioning for contributors/forks. | Enterprise repos with dedicated eval API budgets and standardized single-vendor CI. |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A — 3-Tier Evals (Deterministic T1+T2 in CI + zero-dep `fetch` T3 local runner)**
- **Why:** Preserves `ADR-0002`'s zero-flake, zero-secret PR CI guarantee while closing the real behavioral verification gap. Using Node 22+'s native `fetch` against the standard OpenAI-compatible `/chat/completions` contract avoids vendor lock-in and keeps `package.json` lean. Pure scoring/rubric functions in `evals/run-behavioral.ts` stay deterministically unit-tested in `pnpm eval`, and mechanical line budgets (`SKILL.md <= 80`, `references/*.md <= 120`) prevent prompt bloat permanently.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../.context-factory/principles/kiss.md), [`principles/single-responsibility.md`](../../.context-factory/principles/single-responsibility.md), [`rules/global/1-3-1-rule.md`](../../.context-factory/rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Adding Skills #2+ requires zero CI edits; bloat regressions fail CI automatically; maintainers get repeatable baseline-vs-skill reports in gitignored `evals/results/` before cutting releases.
- **Tradeoffs / Follow-ups:** Adds `evals/shut-up-shakespeare/prompts.json`, `evals/run-behavioral.ts` (`pnpm eval:llm`), and `EVAL_API_URL` / `EVAL_API_KEY` / `EVAL_MODEL` env-var docs in `README.md`.

## 5. Verification Criteria

- `tests/catalog-contract.test.ts` enforces `SKILL.md <= 80` lines, `references/*.md <= 120` lines, `description` trigger bounds (<= 1024 chars), and generic per-skill self-linting across every skill under `skills/<category>/<name>/`.
- `.github/workflows/ci.yml` installs and smoke-tests all discovered skills generically without hardcoding a single skill name.
- `pnpm eval` validates Tier-1 fixtures, Tier-2 trigger/prompt contracts, and Tier-3 pure scoring/report logic deterministically with zero network calls; `pnpm eval:llm --help` and `--dry-run` exit `0` offline.
