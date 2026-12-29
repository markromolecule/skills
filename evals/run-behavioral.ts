#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import type { CopyLintResult } from "../types/catalog.d.ts";

export interface PositiveTriggerCase {
  readonly id: string;
  readonly prompt: string;
  readonly expectedTerms: readonly string[];
}

export interface NegativeTriggerCase {
  readonly id: string;
  readonly prompt: string;
  readonly excludedBy: readonly string[];
}

export interface TriggerCases {
  readonly positive: readonly PositiveTriggerCase[];
  readonly negative: readonly NegativeTriggerCase[];
}

export interface BehavioralCase {
  readonly id: string;
  readonly surface: "ui" | "markdown" | "code-comments";
  readonly extension: ".txt" | ".md" | ".ts" | ".py";
  readonly prompt: string;
  readonly requiredTerms: readonly string[];
  readonly forbiddenSubstrings: readonly string[];
  readonly maxWords: number;
}

export interface BehavioralPromptsConfig {
  readonly skillName: string;
  readonly targetSkill: string;
  readonly references: readonly string[];
  readonly linterScript: string;
  readonly triggerCases: TriggerCases;
  readonly behavioralCases: readonly BehavioralCase[];
}

export interface TriggerAlignmentReport {
  readonly passed: boolean;
  readonly hasUseWhenClause: boolean;
  readonly hasDoNotUseClause: boolean;
  readonly positiveFailures: readonly string[];
  readonly negativeFailures: readonly string[];
}

export interface BehavioralGrade {
  readonly passed: boolean;
  readonly lintErrorCount: number;
  readonly lintWarningCount: number;
  readonly missingRequiredTerms: readonly string[];
  readonly foundForbiddenSubstrings: readonly string[];
  readonly wordCount: number;
  readonly withinWordBudget: boolean;
}

export interface BehavioralCaseComparison {
  readonly id: string;
  readonly surface: BehavioralCase["surface"];
  readonly baseline: BehavioralGrade;
  readonly withSkill: BehavioralGrade;
  readonly baselineOutput: string;
  readonly withSkillOutput: string;
}

export interface BehavioralRunSummary {
  readonly skillName: string;
  readonly model: string;
  readonly endpoint: string;
  readonly timestamp: string;
  readonly triggerAlignment: TriggerAlignmentReport;
  readonly comparisons: readonly BehavioralCaseComparison[];
}

const EVALS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(EVALS_DIR, "..");
const DEFAULT_API_URL = "https://api.openai.com/v1/chat/completions";
const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REQUEST_TIMEOUT_MS = 60_000;

const HELP_TEXT = [
  "run-behavioral.ts - Opt-in Tier-3 with-skill vs. without-skill LLM eval runner",
  "",
  "Usage:",
  "  pnpm eval:llm --dry-run",
  "  EVAL_API_KEY=... EVAL_MODEL=gpt-4o-mini pnpm eval:llm [--skill shut-up-shakespeare]",
  "",
  "Options:",
  "  --skill <name>   Skill eval folder under evals/ (default: shut-up-shakespeare)",
  "  --dry-run        Validate prompts.json and Tier-2 trigger alignment without calling an LLM",
  "  --out <prefix>   Optional output file prefix (default: evals/results/<skill>-<timestamp>)",
  "  -h, --help       Show this help",
  "",
  "Environment:",
  `  EVAL_API_URL     OpenAI-compatible chat completions URL (default: ${DEFAULT_API_URL})`,
  "  EVAL_API_KEY     API key (optional only for http://localhost or http://127.0.0.1)",
  "  EVAL_MODEL       Model identifier (required for live runs)",
].join("\n");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string`);
  }
  return value;
}

function assertStringArray(
  value: unknown,
  label: string,
  allowEmpty = false,
): readonly string[] {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0)) {
    throw new Error(
      `${label} must be ${allowEmpty ? "an" : "a non-empty"} string array`,
    );
  }
  return value.map((item, idx) => assertString(item, `${label}[${idx}]`));
}

function assertPositiveInt(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer`);
  }
  return value;
}

export function parsePromptsConfig(raw: unknown): BehavioralPromptsConfig {
  if (!isRecord(raw)) {
    throw new Error("prompts.json must be a JSON object");
  }
  const triggersRaw = raw.triggerCases;
  if (!isRecord(triggersRaw)) {
    throw new Error("prompts.json triggerCases must be an object");
  }
  if (
    !Array.isArray(triggersRaw.positive) ||
    triggersRaw.positive.length === 0
  ) {
    throw new Error("triggerCases.positive must be a non-empty array");
  }
  if (
    !Array.isArray(triggersRaw.negative) ||
    triggersRaw.negative.length === 0
  ) {
    throw new Error("triggerCases.negative must be a non-empty array");
  }
  if (!Array.isArray(raw.behavioralCases) || raw.behavioralCases.length === 0) {
    throw new Error("behavioralCases must be a non-empty array");
  }

  const positive: PositiveTriggerCase[] = triggersRaw.positive.map(
    (entry: unknown, idx: number) => {
      if (!isRecord(entry)) {
        throw new Error(`triggerCases.positive[${idx}] must be an object`);
      }
      return {
        id: assertString(entry.id, `triggerCases.positive[${idx}].id`),
        prompt: assertString(
          entry.prompt,
          `triggerCases.positive[${idx}].prompt`,
        ),
        expectedTerms: assertStringArray(
          entry.expectedTerms,
          `triggerCases.positive[${idx}].expectedTerms`,
        ),
      };
    },
  );

  const negative: NegativeTriggerCase[] = triggersRaw.negative.map(
    (entry: unknown, idx: number) => {
      if (!isRecord(entry)) {
        throw new Error(`triggerCases.negative[${idx}] must be an object`);
      }
      return {
        id: assertString(entry.id, `triggerCases.negative[${idx}].id`),
        prompt: assertString(
          entry.prompt,
          `triggerCases.negative[${idx}].prompt`,
        ),
        excludedBy: assertStringArray(
          entry.excludedBy,
          `triggerCases.negative[${idx}].excludedBy`,
          true,
        ),
      };
    },
  );

  const behavioralCases: BehavioralCase[] = raw.behavioralCases.map(
    (entry: unknown, idx: number) => {
      if (!isRecord(entry)) {
        throw new Error(`behavioralCases[${idx}] must be an object`);
      }
      const surface = entry.surface;
      if (
        surface !== "ui" &&
        surface !== "markdown" &&
        surface !== "code-comments"
      ) {
        throw new Error(
          `behavioralCases[${idx}].surface must be ui, markdown, or code-comments`,
        );
      }
      const ext = entry.extension;
      if (ext !== ".txt" && ext !== ".md" && ext !== ".ts" && ext !== ".py") {
        throw new Error(
          `behavioralCases[${idx}].extension must be .txt, .md, .ts, or .py`,
        );
      }
      return {
        id: assertString(entry.id, `behavioralCases[${idx}].id`),
        surface,
        extension: ext,
        prompt: assertString(entry.prompt, `behavioralCases[${idx}].prompt`),
        requiredTerms: assertStringArray(
          entry.requiredTerms,
          `behavioralCases[${idx}].requiredTerms`,
        ),
        forbiddenSubstrings: assertStringArray(
          entry.forbiddenSubstrings,
          `behavioralCases[${idx}].forbiddenSubstrings`,
        ),
        maxWords: assertPositiveInt(
          entry.maxWords,
          `behavioralCases[${idx}].maxWords`,
        ),
      };
    },
  );

  return {
    skillName: assertString(raw.skillName, "skillName"),
    targetSkill: assertString(raw.targetSkill, "targetSkill"),
    references: assertStringArray(raw.references, "references", true),
    linterScript: assertString(raw.linterScript, "linterScript"),
    triggerCases: { positive, negative },
    behavioralCases,
  };
}

export function extractFrontmatterDescription(skillMarkdown: string): string {
  const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(skillMarkdown);
  if (!fmMatch?.[1]) {
    throw new Error("Missing YAML frontmatter in SKILL.md");
  }
  const descMatch = /^description:\s*(.+)$/m.exec(fmMatch[1]);
  if (!descMatch?.[1]) {
    throw new Error('Missing "description" line in SKILL.md frontmatter');
  }
  return descMatch[1].trim().replace(/^["']|["']$/g, "");
}

export function evaluateTriggerAlignment(
  description: string,
  triggerCases: TriggerCases,
): TriggerAlignmentReport {
  const lower = description.toLowerCase();
  const useWhenIdx = lower.indexOf("use when");
  const doNotUseIdx = lower.indexOf("do not use");
  const hasUseWhenClause = useWhenIdx !== -1;
  const hasDoNotUseClause = doNotUseIdx !== -1;

  const positiveScope =
    doNotUseIdx !== -1 ? lower.slice(0, doNotUseIdx) : lower;
  const negativeScope = doNotUseIdx !== -1 ? lower.slice(doNotUseIdx) : "";

  const positiveFailures: string[] = [];
  for (const item of triggerCases.positive) {
    const promptLower = item.prompt.toLowerCase();
    for (const term of item.expectedTerms) {
      const normalized = term.toLowerCase();
      if (!promptLower.includes(normalized)) {
        positiveFailures.push(
          `${item.id}: prompt missing expected term "${term}"`,
        );
      }
      if (!positiveScope.includes(normalized)) {
        positiveFailures.push(
          `${item.id}: SKILL.md positive description missing "${term}"`,
        );
      }
    }
  }

  const positiveTokens = [
    "ui copy",
    "ui strings",
    "markdown docs",
    "readmes",
    "code comments",
    "ai filler",
    "em-dashes",
  ];
  const negativeFailures: string[] = [];
  for (const item of triggerCases.negative) {
    const promptLower = item.prompt.toLowerCase();
    for (const excl of item.excludedBy) {
      if (!negativeScope.includes(excl.toLowerCase())) {
        negativeFailures.push(
          `${item.id}: SKILL.md "Do not use" clause missing exclusion "${excl}"`,
        );
      }
    }
    const accidentalHit = positiveTokens.find((token) =>
      promptLower.includes(token),
    );
    if (accidentalHit !== undefined) {
      negativeFailures.push(
        `${item.id}: negative prompt unexpectedly contains positive trigger "${accidentalHit}"`,
      );
    }
  }

  const passed =
    hasUseWhenClause &&
    hasDoNotUseClause &&
    positiveFailures.length === 0 &&
    negativeFailures.length === 0;

  return {
    passed,
    hasUseWhenClause,
    hasDoNotUseClause,
    positiveFailures,
    negativeFailures,
  };
}

function parseLintJson(stdout: string): CopyLintResult {
  const parsed: unknown = JSON.parse(stdout);
  if (
    !isRecord(parsed) ||
    typeof parsed.passed !== "boolean" ||
    typeof parsed.errorCount !== "number" ||
    typeof parsed.warningCount !== "number" ||
    !Array.isArray(parsed.findings)
  ) {
    throw new Error("Invalid JSON returned by lint-copy.mjs");
  }
  return {
    passed: parsed.passed,
    errorCount: parsed.errorCount,
    warningCount: parsed.warningCount,
    findings: [],
  };
}

export async function gradeBehavioralOutput(
  output: string,
  evalCase: BehavioralCase,
  linterAbsPath: string,
): Promise<BehavioralGrade> {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "skill-eval-"));
  try {
    const sampleFile = path.join(tempDir, `output${evalCase.extension}`);
    await writeFile(sampleFile, output, "utf8");
    const run = spawnSync(
      process.execPath,
      [linterAbsPath, "--file", sampleFile, "--strict", "--json"],
      { encoding: "utf8" },
    );
    if (run.status !== 0 && run.status !== 1) {
      throw new Error(
        `lint-copy.mjs exited ${String(run.status)}: ${run.stderr}`,
      );
    }
    const lint = parseLintJson(run.stdout);
    const lowerOutput = output.toLowerCase();
    const missingRequiredTerms = evalCase.requiredTerms.filter(
      (term) => !lowerOutput.includes(term.toLowerCase()),
    );
    const foundForbiddenSubstrings = evalCase.forbiddenSubstrings.filter(
      (sub) => lowerOutput.includes(sub.toLowerCase()),
    );
    const words = output.match(/[\p{L}\p{N}]+(?:['’_-][\p{L}\p{N}]+)*/gu) ?? [];
    const wordCount = words.length;
    const withinWordBudget = wordCount <= evalCase.maxWords;

    const passed =
      lint.errorCount === 0 &&
      lint.warningCount === 0 &&
      missingRequiredTerms.length === 0 &&
      foundForbiddenSubstrings.length === 0 &&
      withinWordBudget;

    return {
      passed,
      lintErrorCount: lint.errorCount,
      lintWarningCount: lint.warningCount,
      missingRequiredTerms,
      foundForbiddenSubstrings,
      wordCount,
      withinWordBudget,
    };
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

export function formatBehavioralReport(summary: BehavioralRunSummary): string {
  const lines = [
    `# Behavioral Eval Report: \`${summary.skillName}\``,
    "",
    `- **Model:** \`${summary.model}\``,
    `- **Endpoint:** \`${summary.endpoint}\``,
    `- **Timestamp:** ${summary.timestamp}`,
    `- **Tier-2 Trigger Alignment:** ${summary.triggerAlignment.passed ? "PASS" : "FAIL"}`,
    "",
    "| Case | Surface | Baseline (err/warn) | With Skill (err/warn) | Baseline Pass | With Skill Pass | Words (Base → Skill) |",
    "| ---- | ------- | ------------------- | --------------------- | ------------- | --------------- | -------------------- |",
  ];

  for (const row of summary.comparisons) {
    lines.push(
      `| \`${row.id}\` | \`${row.surface}\` | ${row.baseline.lintErrorCount}/${row.baseline.lintWarningCount} | ${row.withSkill.lintErrorCount}/${row.withSkill.lintWarningCount} | ${row.baseline.passed ? "yes" : "no"} | ${row.withSkill.passed ? "yes" : "no"} | ${row.baseline.wordCount} → ${row.withSkill.wordCount} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

async function callChatCompletion(
  apiUrl: string,
  apiKey: string | undefined,
  model: string,
  systemPrompt: string | null,
  userPrompt: string,
): Promise<string> {
  const messages: Array<{ readonly role: string; readonly content: string }> =
    [];
  if (systemPrompt !== null) {
    messages.push({ role: "system", content: systemPrompt });
  }
  messages.push({ role: "user", content: userPrompt });

  const headers: Record<string, string> = {
    "content-type": "application/json",
  };
  if (apiKey !== undefined && apiKey.length > 0) {
    headers.authorization = `Bearer ${apiKey}`;
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ model, temperature: 0, messages }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `LLM endpoint returned HTTP ${response.status}: ${body.slice(0, 300)}`,
    );
  }

  const payload: unknown = await response.json();
  if (
    !isRecord(payload) ||
    !Array.isArray(payload.choices) ||
    payload.choices.length === 0
  ) {
    throw new Error("Unexpected response shape: missing choices array");
  }
  const firstChoice: unknown = payload.choices[0];
  if (!isRecord(firstChoice) || !isRecord(firstChoice.message)) {
    throw new Error("Unexpected response shape: missing choices[0].message");
  }
  return assertString(
    firstChoice.message.content,
    "choices[0].message.content",
  ).trim();
}

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

async function runCli(argv: readonly string[]): Promise<number> {
  let values: {
    readonly skill: string;
    readonly "dry-run": boolean;
    readonly out?: string | undefined;
    readonly help: boolean;
  };
  try {
    ({ values } = parseArgs({
      args: [...argv],
      options: {
        skill: { type: "string", default: "shut-up-shakespeare" },
        "dry-run": { type: "boolean", default: false },
        out: { type: "string" },
        help: { type: "boolean", short: "h", default: false },
      },
      allowPositionals: false,
    }));
  } catch (error: unknown) {
    console.error(
      `Error: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    console.error(HELP_TEXT);
    return 2;
  }

  if (values.help) {
    console.log(HELP_TEXT);
    return 0;
  }

  if (!KEBAB_CASE_REGEX.test(values.skill)) {
    console.error("Error: --skill must be a valid kebab-case skill name.");
    return 2;
  }

  const promptsPath = path.join(EVALS_DIR, values.skill, "prompts.json");
  const config = parsePromptsConfig(
    JSON.parse(await readFile(promptsPath, "utf8")),
  );
  const skillMarkdown = await readFile(
    path.join(REPO_ROOT, config.targetSkill),
    "utf8",
  );
  const description = extractFrontmatterDescription(skillMarkdown);
  const triggerAlignment = evaluateTriggerAlignment(
    description,
    config.triggerCases,
  );

  if (values["dry-run"]) {
    console.log(
      `DRY-RUN [${config.skillName}] triggers=${triggerAlignment.passed ? "PASS" : "FAIL"} positive=${config.triggerCases.positive.length} negative=${config.triggerCases.negative.length} behavioral=${config.behavioralCases.length}`,
    );
    if (!triggerAlignment.passed) {
      console.error(JSON.stringify(triggerAlignment, null, 2));
      return 1;
    }
    return 0;
  }

  const apiUrl = process.env.EVAL_API_URL?.trim() || DEFAULT_API_URL;
  const apiKey = process.env.EVAL_API_KEY?.trim();
  const model = process.env.EVAL_MODEL?.trim();

  if (!model) {
    console.error(
      "Error: Set EVAL_MODEL (and EVAL_API_KEY for remote endpoints), or pass --dry-run.",
    );
    return 2;
  }
  if (!apiKey && !isLocalhostUrl(apiUrl)) {
    console.error(
      "Error: Set EVAL_API_KEY for non-localhost EVAL_API_URL, or pass --dry-run.",
    );
    return 2;
  }

  const refDocs = await Promise.all(
    config.references.map((relPath) =>
      readFile(path.join(REPO_ROOT, relPath), "utf8"),
    ),
  );
  const skillSystemPrompt = [skillMarkdown, ...refDocs].join("\n\n---\n\n");
  const linterAbsPath = path.join(REPO_ROOT, config.linterScript);

  const comparisons: BehavioralCaseComparison[] = [];
  for (const evalCase of config.behavioralCases) {
    const [baselineOutput, withSkillOutput] = await Promise.all([
      callChatCompletion(apiUrl, apiKey, model, null, evalCase.prompt),
      callChatCompletion(
        apiUrl,
        apiKey,
        model,
        skillSystemPrompt,
        evalCase.prompt,
      ),
    ]);
    const [baseline, withSkill] = await Promise.all([
      gradeBehavioralOutput(baselineOutput, evalCase, linterAbsPath),
      gradeBehavioralOutput(withSkillOutput, evalCase, linterAbsPath),
    ]);
    comparisons.push({
      id: evalCase.id,
      surface: evalCase.surface,
      baseline,
      withSkill,
      baselineOutput,
      withSkillOutput,
    });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const summary: BehavioralRunSummary = {
    skillName: config.skillName,
    model,
    endpoint: apiUrl,
    timestamp,
    triggerAlignment,
    comparisons,
  };

  const resultsDir = path.join(EVALS_DIR, "results");
  await mkdir(resultsDir, { recursive: true });
  const prefix = values.out
    ? path.resolve(process.cwd(), values.out)
    : path.join(resultsDir, `${config.skillName}-${timestamp}`);

  const markdownReport = formatBehavioralReport(summary);
  await Promise.all([
    writeFile(`${prefix}.json`, JSON.stringify(summary, null, 2), "utf8"),
    writeFile(`${prefix}.md`, markdownReport, "utf8"),
  ]);

  console.log(markdownReport);
  console.log(`Saved reports to ${prefix}.json and ${prefix}.md`);

  const allPassed =
    triggerAlignment.passed && comparisons.every((row) => row.withSkill.passed);
  return allPassed ? 0 : 1;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runCli(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
}
