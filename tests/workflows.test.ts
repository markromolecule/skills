import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { parse as parseYaml } from "yaml";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) {
    assert.fail(`${label} must be an object`);
  }
  return value;
}

function assertStringArray(value: unknown, label: string): readonly string[] {
  if (!Array.isArray(value)) {
    assert.fail(`${label} must be an array`);
  }
  return value.map((item, idx) => {
    if (typeof item !== "string") {
      assert.fail(`${label}[${idx}] must be a string`);
    }
    return item;
  });
}

describe("GitHub Actions CI/CD workflows", () => {
  it("configures composite setup action with frozen-lockfile pnpm install", async () => {
    const raw = await readFile(
      path.join(REPO_ROOT, ".github", "actions", "setup", "action.yml"),
      "utf8",
    );
    const action = assertRecord(parseYaml(raw), "setup/action.yml");
    const runs = assertRecord(action.runs, "setup/action.yml runs");
    assert.equal(runs.using, "composite");
    assert.match(raw, /pnpm install --frozen-lockfile/);
  });

  it("enforces master target, least-privilege permissions, and complete ci-gate in ci.yml", async () => {
    const raw = await readFile(
      path.join(REPO_ROOT, ".github", "workflows", "ci.yml"),
      "utf8",
    );
    const workflow = assertRecord(parseYaml(raw), "ci.yml");

    const triggers = assertRecord(workflow.on, "ci.yml on");
    const push = assertRecord(triggers.push, "ci.yml on.push");
    const pullRequest = assertRecord(
      triggers.pull_request,
      "ci.yml on.pull_request",
    );
    assert.deepEqual(assertStringArray(push.branches, "push.branches"), [
      "master",
    ]);
    assert.deepEqual(
      assertStringArray(pullRequest.branches, "pull_request.branches"),
      ["master"],
    );

    const permissions = assertRecord(
      workflow.permissions,
      "ci.yml permissions",
    );
    assert.deepEqual(permissions, { contents: "read" });

    const jobs = assertRecord(workflow.jobs, "ci.yml jobs");
    const expectedChecks = [
      "format",
      "typecheck",
      "unit-tests",
      "skill-evals",
      "npx-install-check",
    ];
    for (const jobName of expectedChecks) {
      assert.ok(jobName in jobs, `ci.yml must define job "${jobName}"`);
    }

    const ciGate = assertRecord(jobs["ci-gate"], "ci.yml jobs.ci-gate");
    assert.equal(ciGate.if, "always()");
    const gateNeeds = assertStringArray(ciGate.needs, "ci-gate.needs");
    assert.deepEqual([...gateNeeds].sort(), [...expectedChecks].sort());
  });

  it("enforces tag/version verification, least-privilege scoping, and full gates in release.yml", async () => {
    const raw = await readFile(
      path.join(REPO_ROOT, ".github", "workflows", "release.yml"),
      "utf8",
    );
    const workflow = assertRecord(parseYaml(raw), "release.yml");

    const triggers = assertRecord(workflow.on, "release.yml on");
    const push = assertRecord(triggers.push, "release.yml on.push");
    const tags = assertStringArray(push.tags, "release.yml on.push.tags");
    assert.ok(tags.some((pattern) => pattern.startsWith("v[0-9]+")));

    const topPermissions = assertRecord(
      workflow.permissions,
      "release.yml permissions",
    );
    assert.deepEqual(topPermissions, { contents: "read" });

    const jobs = assertRecord(workflow.jobs, "release.yml jobs");
    assert.ok("verify" in jobs, "release.yml must define verify job");
    const publish = assertRecord(
      jobs["publish-release"],
      "release.yml jobs.publish-release",
    );
    assert.equal(publish.needs, "verify");
    assert.deepEqual(
      assertRecord(publish.permissions, "publish-release.permissions"),
      { contents: "write" },
    );

    assert.match(raw, /pnpm format:check/);
    assert.match(raw, /pnpm typecheck/);
    assert.match(raw, /pnpm test/);
    assert.match(raw, /pnpm eval/);
    assert.match(raw, /CHANGELOG\.md/);
    assert.match(raw, /skills@latest add/);
  });
});
