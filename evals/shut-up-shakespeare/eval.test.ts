import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import type { CopyLintFinding, CopyLintResult } from "../../types/catalog.d.ts";
import {
  evaluateTriggerAlignment,
  extractFrontmatterDescription,
  formatBehavioralReport,
  gradeBehavioralOutput,
  parsePromptsConfig,
} from "../run-behavioral.ts";

const EVAL_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(EVAL_DIR, "..", "..");

interface CopyScenario {
  readonly id: string;
  readonly name: string;
  readonly badFixture: string;
  readonly goodFixture: string;
  readonly contentMdFixture?: string;
  readonly expectedBadRules: readonly string[];
}

interface ContractCheck {
  readonly file: string;
  readonly requiredSubstrings: readonly string[];
}

interface EvalSuiteConfig {
  readonly id: string;
  readonly targetSkill: string;
  readonly linterScript: string;
  readonly copyScenarios: readonly CopyScenario[];
  readonly contractChecks: readonly ContractCheck[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    assert.fail(`${label} must be a non-empty string`);
  }
  return value;
}

function assertNumber(value: unknown, label: string): number {
  if (typeof value !== "number") {
    assert.fail(`${label} must be a number`);
  }
  return value;
}

function assertBoolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") {
    assert.fail(`${label} must be a boolean`);
  }
  return value;
}

function assertStringArray(value: unknown, label: string): readonly string[] {
  if (!Array.isArray(value) || value.length === 0) {
    assert.fail(`${label} must be a non-empty string array`);
  }
  return value.map((entry, idx) => assertString(entry, `${label}[${idx}]`));
}

function parseCopyLintFinding(value: unknown): CopyLintFinding {
  if (!isRecord(value)) {
    assert.fail("Finding must be an object");
  }
  const severity = value.severity;
  if (severity !== "error" && severity !== "warning") {
    assert.fail("Finding severity must be 'error' or 'warning'");
  }
  const suggestion =
    value.suggestion !== undefined
      ? assertString(value.suggestion, "finding.suggestion")
      : undefined;
  return {
    rule: assertString(value.rule, "finding.rule"),
    severity,
    line: assertNumber(value.line, "finding.line"),
    column: assertNumber(value.column, "finding.column"),
    match: assertString(value.match, "finding.match"),
    message: assertString(value.message, "finding.message"),
    ...(suggestion !== undefined ? { suggestion } : {}),
  };
}

function parseCopyLintResult(value: unknown): CopyLintResult {
  if (!isRecord(value) || !Array.isArray(value.findings)) {
    assert.fail("Invalid CopyLintResult payload");
  }
  return {
    passed: assertBoolean(value.passed, "result.passed"),
    errorCount: assertNumber(value.errorCount, "result.errorCount"),
    warningCount: assertNumber(value.warningCount, "result.warningCount"),
    findings: value.findings.map(parseCopyLintFinding),
  };
}

function parseEvalConfig(raw: unknown): EvalSuiteConfig {
  if (!isRecord(raw)) {
    assert.fail("eval.json must parse to an object");
  }
  if (!Array.isArray(raw.copyScenarios) || raw.copyScenarios.length === 0) {
    assert.fail("eval.json copyScenarios must be a non-empty array");
  }
  if (!Array.isArray(raw.contractChecks) || raw.contractChecks.length === 0) {
    assert.fail("eval.json contractChecks must be a non-empty array");
  }

  const copyScenarios: CopyScenario[] = raw.copyScenarios.map(
    (entry: unknown, index: number) => {
      if (!isRecord(entry)) {
        assert.fail(`copyScenarios[${index}] must be an object`);
      }
      const contentMdFixture =
        entry.contentMdFixture !== undefined
          ? assertString(
              entry.contentMdFixture,
              `copyScenarios[${index}].contentMdFixture`,
            )
          : undefined;
      return {
        id: assertString(entry.id, `copyScenarios[${index}].id`),
        name: assertString(entry.name, `copyScenarios[${index}].name`),
        badFixture: assertString(
          entry.badFixture,
          `copyScenarios[${index}].badFixture`,
        ),
        goodFixture: assertString(
          entry.goodFixture,
          `copyScenarios[${index}].goodFixture`,
        ),
        ...(contentMdFixture !== undefined ? { contentMdFixture } : {}),
        expectedBadRules: assertStringArray(
          entry.expectedBadRules,
          `copyScenarios[${index}].expectedBadRules`,
        ),
      };
    },
  );

  const contractChecks: ContractCheck[] = raw.contractChecks.map(
    (entry: unknown, index: number) => {
      if (!isRecord(entry)) {
        assert.fail(`contractChecks[${index}] must be an object`);
      }
      return {
        file: assertString(entry.file, `contractChecks[${index}].file`),
        requiredSubstrings: assertStringArray(
          entry.requiredSubstrings,
          `contractChecks[${index}].requiredSubstrings`,
        ),
      };
    },
  );

  return {
    id: assertString(raw.id, "eval.id"),
    targetSkill: assertString(raw.targetSkill, "eval.targetSkill"),
    linterScript: assertString(raw.linterScript, "eval.linterScript"),
    copyScenarios,
    contractChecks,
  };
}

function runLinterCli(
  linterAbsPath: string,
  targetAbsPath: string,
  contentMdAbsPath?: string,
): { readonly status: number | null; readonly result: CopyLintResult } {
  const args = [linterAbsPath, "--file", targetAbsPath, "--strict", "--json"];
  if (contentMdAbsPath !== undefined) {
    args.push("--content-md", contentMdAbsPath);
  }
  const run = spawnSync(process.execPath, args, { encoding: "utf8" });
  assert.equal(
    run.stderr.trim(),
    "",
    `Unexpected stderr for ${targetAbsPath}: ${run.stderr}`,
  );
  return {
    status: run.status,
    result: parseCopyLintResult(JSON.parse(run.stdout)),
  };
}

const config = parseEvalConfig(
  JSON.parse(await readFile(path.join(EVAL_DIR, "eval.json"), "utf8")),
);
const LINTER_ABS_PATH = path.join(REPO_ROOT, config.linterScript);

describe(`eval suite: ${config.id}`, () => {
  for (const scenario of config.copyScenarios) {
    it(`scenario [${scenario.id}]: ${scenario.name}`, () => {
      const contentMdAbsPath = scenario.contentMdFixture
        ? path.join(EVAL_DIR, scenario.contentMdFixture)
        : undefined;

      const badRun = runLinterCli(
        LINTER_ABS_PATH,
        path.join(EVAL_DIR, scenario.badFixture),
        contentMdAbsPath,
      );
      assert.equal(
        badRun.status,
        1,
        `Bad fixture "${scenario.badFixture}" must exit 1`,
      );
      assert.equal(badRun.result.passed, false);

      const triggeredRules = new Set(
        badRun.result.findings.map((finding) => finding.rule),
      );
      for (const expectedRule of scenario.expectedBadRules) {
        assert.ok(
          triggeredRules.has(expectedRule),
          `Expected rule "${expectedRule}" in "${scenario.badFixture}", got [${[...triggeredRules].join(", ")}]`,
        );
      }

      const goodRun = runLinterCli(
        LINTER_ABS_PATH,
        path.join(EVAL_DIR, scenario.goodFixture),
        contentMdAbsPath,
      );
      assert.equal(
        goodRun.status,
        0,
        `Good fixture "${scenario.goodFixture}" must pass cleanly: ${JSON.stringify(goodRun.result.findings)}`,
      );
      assert.equal(goodRun.result.passed, true);
      assert.equal(goodRun.result.errorCount, 0);
      assert.equal(goodRun.result.warningCount, 0);
    });
  }

  it("satisfies all SKILL.md, layering reference, and CONTENT.md template contracts", async () => {
    for (const check of config.contractChecks) {
      const content = await readFile(path.join(REPO_ROOT, check.file), "utf8");
      for (const required of check.requiredSubstrings) {
        assert.ok(
          content.includes(required),
          `Expected "${required}" inside ${check.file}`,
        );
      }
    }
  });

  it("Tier 2: satisfies positive and negative trigger routing contracts in prompts.json", async () => {
    const promptsConfig = parsePromptsConfig(
      JSON.parse(await readFile(path.join(EVAL_DIR, "prompts.json"), "utf8")),
    );
    const skillRaw = await readFile(
      path.join(REPO_ROOT, promptsConfig.targetSkill),
      "utf8",
    );
    const description = extractFrontmatterDescription(skillRaw);
    const report = evaluateTriggerAlignment(
      description,
      promptsConfig.triggerCases,
    );

    assert.equal(report.hasUseWhenClause, true);
    assert.equal(report.hasDoNotUseClause, true);
    assert.deepEqual(report.positiveFailures, []);
    assert.deepEqual(report.negativeFailures, []);
    assert.equal(report.passed, true);
  });

  it("Tier 3 (offline): grades sloppy baseline vs. clean with-skill outputs and formats report", async () => {
    const promptsConfig = parsePromptsConfig(
      JSON.parse(await readFile(path.join(EVAL_DIR, "prompts.json"), "utf8")),
    );
    const uiCase = promptsConfig.behavioralCases[0];
    if (uiCase === undefined) {
      assert.fail("Expected at least one behavioral case");
    }

    const sloppyBaseline =
      "Elevate your workflow — seamless CSV exports up to 50 MB!!";
    const cleanWithSkill =
      "Export CSV files up to 50 MB.\n\nButton: Export CSV";

    const baselineGrade = await gradeBehavioralOutput(
      sloppyBaseline,
      uiCase,
      LINTER_ABS_PATH,
    );
    assert.equal(baselineGrade.passed, false);
    assert.ok(baselineGrade.lintErrorCount > 0);
    assert.ok(baselineGrade.foundForbiddenSubstrings.length > 0);

    const skillGrade = await gradeBehavioralOutput(
      cleanWithSkill,
      uiCase,
      LINTER_ABS_PATH,
    );
    assert.equal(skillGrade.passed, true);
    assert.equal(skillGrade.lintErrorCount, 0);
    assert.equal(skillGrade.lintWarningCount, 0);
    assert.deepEqual(skillGrade.missingRequiredTerms, []);
    assert.deepEqual(skillGrade.foundForbiddenSubstrings, []);

    const markdown = formatBehavioralReport({
      skillName: promptsConfig.skillName,
      model: "dry-run-model",
      endpoint: "http://localhost:11434/v1/chat/completions",
      timestamp: "2026-12-28T00-00-00Z",
      triggerAlignment: {
        passed: true,
        hasUseWhenClause: true,
        hasDoNotUseClause: true,
        positiveFailures: [],
        negativeFailures: [],
      },
      comparisons: [
        {
          id: uiCase.id,
          surface: uiCase.surface,
          baseline: baselineGrade,
          withSkill: skillGrade,
          baselineOutput: sloppyBaseline,
          withSkillOutput: cleanWithSkill,
        },
      ],
    });
    assert.match(markdown, /# Behavioral Eval Report: `shut-up-shakespeare`/);
    assert.match(markdown, /\| `ui-hero-and-cta` \| `ui` \|/);
  });

  it("Tier 3 (offline CLI): supports --help, --dry-run, and exits 2 when live env vars are missing", () => {
    const runnerPath = path.join(REPO_ROOT, "evals", "run-behavioral.ts");

    const helpRun = spawnSync(process.execPath, [runnerPath, "--help"], {
      encoding: "utf8",
    });
    assert.equal(helpRun.status, 0);
    assert.match(helpRun.stdout, /EVAL_API_URL/);

    const dryRun = spawnSync(process.execPath, [runnerPath, "--dry-run"], {
      encoding: "utf8",
    });
    assert.equal(dryRun.status, 0);
    assert.match(
      dryRun.stdout,
      /DRY-RUN \[shut-up-shakespeare\] triggers=PASS/,
    );

    const missingEnvRun = spawnSync(process.execPath, [runnerPath], {
      encoding: "utf8",
      env: { PATH: process.env.PATH ?? "" },
    });
    assert.equal(missingEnvRun.status, 2);
    assert.match(missingEnvRun.stderr, /Set EVAL_MODEL/);
  });
});
