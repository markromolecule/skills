---
title: "Tier-2 Trigger Evals and Zero-Dep Tier-3 Behavioral LLM Runner"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/005-production-skill-quality"
base_commit: "ada1f7f"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "2026-12-28"
tags: [task, phase]
---

# Phase 03: Tier-2 Trigger Evals and Zero-Dep Tier-3 Behavioral LLM Runner

## Objective

- Add Tier-2 declarative trigger-routing and behavioral prompt contracts (`evals/shut-up-shakespeare/prompts.json`) validated in `pnpm eval`, plus a zero-dependency opt-in Tier-3 local behavioral LLM runner (`evals/run-behavioral.ts`, `pnpm eval:llm`) that benchmarks baseline vs. with-skill outputs against any OpenAI-compatible endpoint and writes reports to gitignored `evals/results/`.

## Prerequisites

- Phase 02 (`02-anti-bloat-caps-and-generic-multi-skill-ci.md`) completed and verified.
- Active branch must match `feat/005-production-skill-quality` before editing files.

## Scope & Files

- **In Scope:**
  - `evals/shut-up-shakespeare/prompts.json` — positive trigger prompts, negative non-trigger prompts, and 4 behavioral rewrite prompts (UI copy, Markdown README, TypeScript comments, Python comments) with deterministic rubric criteria (forbidden patterns, required facts, max words).
  - `evals/run-behavioral.ts` — zero-dep Node 22+ TypeScript CLI (`--help`, `--dry-run`, `--skill`, `--out`) using native `fetch` to OpenAI-compatible `/chat/completions` (`EVAL_API_URL`, `EVAL_API_KEY`, `EVAL_MODEL`), exporting pure `scoreTriggerAlignment`, `gradeBehavioralOutput`, and `formatBehavioralReport` helpers; writes reports into `evals/results/`.
  - `evals/shut-up-shakespeare/eval.test.ts` & `evals/shut-up-shakespeare/eval.json` — validate Tier-2 trigger/prompt contracts, `SKILL.md` updated contract substrings (`Use when`, `Do not use`, `Bad`, `Good`), and unit-test Tier-3 pure grading/report helpers + `--dry-run` CLI exit `0` offline.
  - `package.json` — add `"eval:llm": "node evals/run-behavioral.ts"` script (zero new dependencies).
  - `README.md` — document `pnpm eval:llm` and env vars concisely (passing `--strict` self-lint `0/0`).
- **Out of Scope:**
  - Running live network LLM calls during `pnpm test` or `pnpm eval` in PR CI (`ADR-0002`, `ADR-0006`).
- **Applicable Rules & Principles:** [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md), [`ADR-0006`](../../adr/ADR-0006-three-tier-skill-evals-and-anti-bloat-budgets.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`error-handling.md`](../../../.context-factory/rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../.context-factory/rules/typescript/common/runtime-validation.md).

## Tasks

- [ ] `03.1` — Create `evals/shut-up-shakespeare/prompts.json` with positive/negative trigger cases and 4 behavioral prompts + rubrics.
- [ ] `03.2` — Implement zero-dep `evals/run-behavioral.ts` (strict TypeScript, `erasableSyntaxOnly: true`, zero `any`, native `fetch`, `--dry-run`, `--help`, exit `2` on missing config, reports written to `evals/results/`).
- [ ] `03.3` — Extend `evals/shut-up-shakespeare/eval.json` and `evals/shut-up-shakespeare/eval.test.ts` with Tier-2 trigger/prompt contract checks and offline unit tests for Tier-3 grading + `--dry-run` CLI.
- [ ] `03.4` — Add `"eval:llm"` to `package.json` and document it concisely in `README.md`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval && pnpm eval:llm --dry-run`
- **Test Cases:** Tier-2 positive triggers match `SKILL.md` description keywords while negative triggers stay excluded; Tier-3 pure grader scores clean vs. sloppy baseline/candidate outputs accurately; `pnpm eval:llm --help` and `--dry-run` exit `0` offline; missing `EVAL_API_KEY` without `--dry-run` exits `2` cleanly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `evals/run-behavioral.ts` compatible with `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `erasableSyntaxOnly`, `verbatimModuleSyntax`). Rollback via `git revert`.
