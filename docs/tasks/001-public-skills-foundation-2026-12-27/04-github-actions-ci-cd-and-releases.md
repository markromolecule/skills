---
title: "GitHub Actions CI/CD, Live npx Discovery Check, and Tag-Driven Releases"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/001-public-skills-foundation"
base_commit: "1f565bf"
status: planned
commit: ""
created: "2026-12-27"
tags: [task, phase, ci-cd, release]
---

# Phase 04: GitHub Actions CI/CD, Live `npx` Discovery Check & Tag-Driven Releases

## Objective

- Configure workflow-native GitHub Actions CI (`ci.yml`) and tag-driven GitHub Releases (`release.yml`) targeting `master`, including a live `npx skills@latest add` discovery & isolation check and workflow invariant tests per [`ADR-0002`](../../adr/ADR-0002-deterministic-workflow-native-ci-and-evals.md).

## Prerequisites

- Phase `03` completed and committed cleanly.
- Active branch must match `feat/001-public-skills-foundation` before editing files.

## Scope & Files

- **In Scope:**
  - `.github/actions/setup/action.yml` — reusable composite action installing Node.js + pnpm with frozen lockfile and store cache.
  - `.github/workflows/ci.yml` — triggers on `push` / `pull_request` to `master` and `workflow_dispatch`; least-privilege `permissions: contents: read`; concurrency cancellation; parallel jobs: `format`, `typecheck` (Node 22 & 24 matrix), `unit-tests`, `skill-evals`, `npx-install-check` (runs `npx --yes skills@latest add` against an isolated repo copy without submodules and verifies ONLY public `skills/<name>/` skills are discovered with zero `.context-factory` leakage), and required `ci-gate`.
  - `.github/workflows/release.yml` — triggers on `v[0-9]+.[0-9]+.[0-9]+*` tags; `verify` job checks tag matches `package.json` version and `CHANGELOG.md` release heading, then runs `format:check`, `typecheck`, `test`, `eval`, and `npx skills` discovery check; `publish-release` job (`permissions: contents: write` scoped strictly to publish) creates GitHub Release via `gh release create`.
  - `tests/workflows.test.ts` — validates `.github/workflows/ci.yml` and `release.yml` invariants (branch target `master`, least-privilege permissions, `--frozen-lockfile`, `ci-gate` job dependencies, tag verification).
- **Out of Scope:**
  - Publishing to npm registry, pushing tags, or creating live GitHub Releases during implementation.
- **Applicable Rules & Principles:** [`devops-agent`](../../../.context-factory/agents/devops-agent/AGENT.md), [`type-safety.md`](../../../.context-factory/rules/typescript/common/type-safety.md), [`kiss.md`](../../../.context-factory/principles/kiss.md).

## Tasks

- [ ] `04.1` — Create `.github/actions/setup/action.yml`, `.github/workflows/ci.yml`, and `.github/workflows/release.yml`.
- [ ] `04.2` — Smoke-test the exact `npx --yes skills@latest add` discovery command locally against a clean repo copy to verify CLI flags and output format match CI assertions.
- [ ] `04.3` — Add `tests/workflows.test.ts` and run full verification suite.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm test && pnpm eval` + local `npx --yes skills@latest add <clean-copy> --list` smoke check
- **Test Cases:** `npx-install-check` detects `shut-up-shakespeare` and asserts zero `.context-factory` skills appear; `workflows.test.ts` verifies least-privilege permissions, `master` trigger, and `ci-gate` coverage.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Upstream `skills@latest` CLI flag or output format changes could affect `npx-install-check`; mitigate by smoke-testing locally against `skills@latest` during execution and asserting clear, minimal output invariants. Rollback: `git revert <phase-04-sha>`.
