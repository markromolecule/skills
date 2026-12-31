import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import type { CopyLintFinding, CopyLintResult } from "../types/catalog.d.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const LINT_SCRIPT_PATH = path.join(
  REPO_ROOT,
  "skills",
  "productivity",
  "shut-up-shakespeare",
  "scripts",
  "lint-copy.mjs",
);

interface LintCopyModule {
  readonly lintCopy: (
    input: string,
    options?: {
      readonly isMarkdown?: boolean;
      readonly codeCommentStyle?: "c-style" | "hash" | null;
      readonly strict?: boolean;
      readonly maxSentenceWords?: number;
      readonly allowedTerms?: readonly string[];
      readonly projectBans?: readonly string[];
    },
  ) => unknown;
  readonly parseContentMdRules: (markdown: string) => unknown;
  readonly stripIgnoredSpans: (
    input: string,
    options?: {
      readonly isMarkdown?: boolean;
      readonly codeCommentStyle?: "c-style" | "hash" | null;
    },
  ) => unknown;
  readonly extractCodeComments: (
    input: string,
    style: "c-style" | "hash",
  ) => unknown;
  readonly detectCodeCommentStyle: (filePath: string) => unknown;
}

interface ContentMdRules {
  readonly allowedTerms: readonly string[];
  readonly projectBans: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLintCopyModule(value: unknown): value is LintCopyModule {
  return (
    isRecord(value) &&
    typeof value.lintCopy === "function" &&
    typeof value.parseContentMdRules === "function" &&
    typeof value.stripIgnoredSpans === "function" &&
    typeof value.extractCodeComments === "function" &&
    typeof value.detectCodeCommentStyle === "function"
  );
}

function assertString(value: unknown, label: string): string {
  if (typeof value !== "string") {
    assert.fail(`${label} must be a string`);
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
  if (!Array.isArray(value)) {
    assert.fail(`${label} must be an array`);
  }
  return value.map((item, idx) => assertString(item, `${label}[${idx}]`));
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
    ruleId: assertString(value.ruleId, "finding.ruleId"),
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
  if (!isRecord(value)) {
    assert.fail("Lint result must be an object");
  }
  if (!Array.isArray(value.findings)) {
    assert.fail("Lint result findings must be an array");
  }
  return {
    passed: assertBoolean(value.passed, "result.passed"),
    errorCount: assertNumber(value.errorCount, "result.errorCount"),
    warningCount: assertNumber(value.warningCount, "result.warningCount"),
    findings: value.findings.map(parseCopyLintFinding),
  };
}

function parseContentRules(value: unknown): ContentMdRules {
  if (!isRecord(value)) {
    assert.fail("parseContentMdRules must return an object");
  }
  return {
    allowedTerms: assertStringArray(value.allowedTerms, "allowedTerms"),
    projectBans: assertStringArray(value.projectBans, "projectBans"),
  };
}

async function loadLintModule(): Promise<LintCopyModule> {
  const imported: unknown = await import(pathToFileURL(LINT_SCRIPT_PATH).href);
  if (!isLintCopyModule(imported)) {
    assert.fail("lint-copy.mjs did not export expected functions");
  }
  return imported;
}

describe("shut-up-shakespeare lint-copy.mjs", () => {
  it("uses zero third-party imports (only node:* built-ins)", async () => {
    const source = await readFile(LINT_SCRIPT_PATH, "utf8");
    const importMatches = [
      ...source.matchAll(/^\s*import\s+[\s\S]*?\s+from\s+["']([^"']+)["'];?/gm),
    ];
    assert.ok(
      importMatches.length > 0,
      "Expected at least one node:* import in lint-copy.mjs",
    );
    for (const match of importMatches) {
      const specifier = match[1] ?? "";
      assert.ok(
        specifier.startsWith("node:"),
        `Disallowed non-builtin import "${specifier}" in consumer script lint-copy.mjs`,
      );
    }
  });

  it("flags em-dashes, spaced en-dashes, and double hyphens while allowing numeric ranges and normal hyphens", async () => {
    const mod = await loadLintModule();

    const dirty = parseCopyLintResult(
      mod.lintCopy("Fast setup — zero config – ready -- now."),
    );
    assert.equal(dirty.passed, false);
    assert.equal(dirty.errorCount, 3);
    assert.deepEqual(
      dirty.findings.map((finding) => finding.rule),
      ["no-em-dash", "no-em-dash", "no-em-dash"],
    );

    const clean = parseCopyLintResult(
      mod.lintCopy("Choose 1–5 plain-English tags for two-factor login."),
    );
    assert.equal(clean.passed, true);
    assert.equal(clean.errorCount, 0);
  });

  it("flags inflated AI vocabulary with plain suggestions without substring false positives", async () => {
    const mod = await loadLintModule();

    const dirty = parseCopyLintResult(
      mod.lintCopy("Elevate your workflow and delve into seamless synergy."),
    );
    assert.equal(dirty.passed, false);
    assert.equal(dirty.errorCount, 4);
    assert.deepEqual(
      dirty.findings.map((finding) => ({
        word: finding.match.toLowerCase(),
        suggestion: finding.suggestion,
      })),
      [
        { word: "elevate", suggestion: "improve" },
        { word: "delve", suggestion: "check" },
        { word: "seamless", suggestion: "smooth" },
        { word: "synergy", suggestion: "teamwork" },
      ],
    );

    const cleanSubstrings = parseCopyLintResult(
      mod.lintCopy("Pull the lever to open the elevator door and use the map."),
    );
    assert.equal(cleanSubstrings.passed, true);
    assert.equal(cleanSubstrings.errorCount, 0);
  });

  it("flags banned AI cadence patterns and repeated exclamation marks", async () => {
    const mod = await loadLintModule();

    const dirty = parseCopyLintResult(
      mod.lintCopy(
        "Oops! In today's fast-paced world, this is not just a form, it's a workspace. Say goodbye to delays!!",
      ),
    );
    assert.equal(dirty.passed, false);
    const rules = new Set(dirty.findings.map((finding) => finding.rule));
    assert.ok(rules.has("no-ai-cadence"));
    assert.ok(rules.has("no-hype-exclamation"));
    assert.ok(dirty.errorCount >= 5);
  });

  it("flags not-only cadence and marketing hype words (powerful, world-class, and siblings)", async () => {
    const mod = await loadLintModule();

    const notOnly = parseCopyLintResult(
      mod.lintCopy("Not only fast but also simple"),
    );
    assert.equal(notOnly.passed, false);
    assert.equal(notOnly.errorCount, 1);
    assert.equal(notOnly.findings[0]?.rule, "no-ai-cadence");

    const notOnlyWithComma = parseCopyLintResult(
      mod.lintCopy("Not only fast, but also simple."),
    );
    assert.equal(notOnlyWithComma.passed, false);
    assert.equal(notOnlyWithComma.errorCount, 1);
    assert.equal(notOnlyWithComma.findings[0]?.rule, "no-ai-cadence");

    const marketingHype = parseCopyLintResult(
      mod.lintCopy("A powerful, world-class solution"),
    );
    assert.equal(marketingHype.passed, false);
    assert.equal(marketingHype.errorCount, 2);
    assert.deepEqual(
      marketingHype.findings.map((finding) => ({
        rule: finding.rule,
        word: finding.match.toLowerCase(),
        suggestion: finding.suggestion,
      })),
      [
        {
          rule: "no-inflated-vocabulary",
          word: "powerful",
          suggestion: "capable",
        },
        {
          rule: "no-inflated-vocabulary",
          word: "world-class",
          suggestion: "strong",
        },
      ],
    );

    const siblingHype = parseCopyLintResult(
      mod.lintCopy(
        "Our best-in-class, industry-leading, state-of-the-art, next-generation, groundbreaking tool.",
      ),
    );
    assert.equal(siblingHype.passed, false);
    assert.equal(siblingHype.errorCount, 5);
    assert.deepEqual(
      siblingHype.findings.map((finding) => ({
        rule: finding.rule,
        word: finding.match.toLowerCase(),
        suggestion: finding.suggestion,
      })),
      [
        {
          rule: "no-inflated-vocabulary",
          word: "best-in-class",
          suggestion: "strong",
        },
        {
          rule: "no-inflated-vocabulary",
          word: "industry-leading",
          suggestion: "proven",
        },
        {
          rule: "no-inflated-vocabulary",
          word: "state-of-the-art",
          suggestion: "modern",
        },
        {
          rule: "no-inflated-vocabulary",
          word: "next-generation",
          suggestion: "new",
        },
        {
          rule: "no-inflated-vocabulary",
          word: "groundbreaking",
          suggestion: "new",
        },
      ],
    );

    const allowlisted = parseCopyLintResult(
      mod.lintCopy("A powerful, world-class solution", {
        allowedTerms: ["powerful"],
      }),
    );
    assert.equal(allowlisted.passed, false);
    assert.equal(allowlisted.errorCount, 1);
    assert.equal(allowlisted.findings[0]?.match.toLowerCase(), "world-class");

    for (const phrase of [
      "Not only fast but also simple",
      "A powerful, world-class solution",
    ]) {
      const cliRun = spawnSync(
        process.execPath,
        [LINT_SCRIPT_PATH, "--text", phrase, "--json"],
        { encoding: "utf8" },
      );
      assert.equal(cliRun.status, 1, `Expected CLI exit 1 for "${phrase}"`);
      const cliJson = parseCopyLintResult(JSON.parse(cliRun.stdout));
      assert.equal(cliJson.passed, false);
    }
  });

  it("flags doc and prose AI throat-clearing patterns cleanly", async () => {
    const mod = await loadLintModule();
    const docSlop = [
      "In this section, we will cover setup.",
      "It is worth noting that the cache acts as a buffer.",
      "Let's dive into this comprehensive guide that plays a vital role.",
      "In conclusion, it should be noted that defaults work.",
    ].join("\n");

    const dirty = parseCopyLintResult(
      mod.lintCopy(docSlop, { isMarkdown: true }),
    );
    assert.equal(dirty.passed, false);
    assert.equal(dirty.errorCount, 8);
    assert.ok(
      dirty.findings.every((finding) => finding.rule === "no-ai-cadence"),
    );

    const cleanDoc = [
      "## Setup",
      "",
      "The cache stores responses for 60 seconds.",
      "Run `pnpm install` before starting the server.",
    ].join("\n");
    const clean = parseCopyLintResult(
      mod.lintCopy(cleanDoc, { isMarkdown: true }),
    );
    assert.equal(clean.passed, true);
    assert.equal(clean.errorCount, 0);
  });

  it("extracts C-style comments with exact line numbers while ignoring strings, regex literals, URLs, JSDoc tags, and pragmas", async () => {
    const mod = await loadLintModule();
    assert.equal(mod.detectCodeCommentStyle("src/app.ts"), "c-style");
    assert.equal(mod.detectCodeCommentStyle("styles/main.css"), "c-style");
    assert.equal(mod.detectCodeCommentStyle("scripts/run.py"), "hash");
    assert.equal(mod.detectCodeCommentStyle("README.md"), null);

    const tsSource = [
      "// @ts-expect-error Elevate seamless synergy in pragma is ignored",
      'const banner = "Elevate your workflow — // not a comment";',
      "const template = `URL https://example.com/elevate ${/* seamless */ 1}`;",
      "const slashPattern = /https?:\\/\\/elevate\\/\\*not-comment\\*\\//g;",
      "/**",
      " * @param {string} id See {@link https://example.com/elevate} and `elevate`.",
      " * Leverage this robust cache — it is worth noting.",
      " */",
      "// eslint-disable-next-line no-console -- elevate ignored",
      "export const ok = true;",
    ].join("\n");

    const result = parseCopyLintResult(
      mod.lintCopy(tsSource, { codeCommentStyle: "c-style" }),
    );
    assert.equal(result.passed, false);
    assert.deepEqual(
      result.findings.map((finding) => ({
        line: finding.line,
        rule: finding.rule,
        match: finding.match.toLowerCase(),
      })),
      [
        { line: 3, rule: "no-inflated-vocabulary", match: "seamless" },
        { line: 7, rule: "no-inflated-vocabulary", match: "leverage" },
        { line: 7, rule: "no-inflated-vocabulary", match: "robust" },
        { line: 7, rule: "no-em-dash", match: "—" },
        { line: 7, rule: "no-ai-cadence", match: "it is worth noting" },
      ],
    );
  });

  it("extracts hash comments in Python/shell/YAML while skipping shebangs, strings, and pragmas", async () => {
    const mod = await loadLintModule();
    const pySource = [
      "#!/usr/bin/env python3",
      'msg = "Elevate # seamless inside string"',
      'doc = """',
      "# Elevate inside triple-quoted string",
      '"""',
      "# noqa: E501 elevate pragma ignored",
      "# type: ignore[misc] seamless pragma ignored",
      "# Leverage retry backoff — acts as a guard.",
    ].join("\n");

    const result = parseCopyLintResult(
      mod.lintCopy(pySource, { codeCommentStyle: "hash" }),
    );
    assert.equal(result.passed, false);
    assert.deepEqual(
      result.findings.map((finding) => ({
        line: finding.line,
        rule: finding.rule,
        match: finding.match.toLowerCase(),
      })),
      [
        { line: 8, rule: "no-inflated-vocabulary", match: "leverage" },
        { line: 8, rule: "no-em-dash", match: "—" },
        { line: 8, rule: "no-ai-cadence", match: "acts as a" },
      ],
    );
  });

  it("handles adversarial comment edge cases: normal prose starting with Global/ESLint, nested templates, division operators, and unquoted YAML URL fragments", async () => {
    const mod = await loadLintModule();

    const trickyTs = [
      "// Global cache — leverage TTL to avoid stale reads.",
      "// ESLint checks must not streamline errors.",
      "const nested = `a ${`b // elevate`} // seamless`; // robust",
      "const ratio = (10 + 20) / 2; // delve",
    ].join("\n");

    const tsResult = parseCopyLintResult(
      mod.lintCopy(trickyTs, { codeCommentStyle: "c-style" }),
    );
    assert.equal(tsResult.passed, false);
    assert.deepEqual(
      tsResult.findings.map((finding) => ({
        line: finding.line,
        rule: finding.rule,
        match: finding.match.toLowerCase(),
      })),
      [
        { line: 1, rule: "no-em-dash", match: "—" },
        { line: 1, rule: "no-inflated-vocabulary", match: "leverage" },
        { line: 2, rule: "no-inflated-vocabulary", match: "streamline" },
        { line: 3, rule: "no-inflated-vocabulary", match: "robust" },
        { line: 4, rule: "no-inflated-vocabulary", match: "delve" },
      ],
    );

    const trickyYaml = [
      "docs_url: https://example.com/guide#elevate-seamless",
      "# Keep timeout under 5 seconds.",
    ].join("\n");
    const yamlResult = parseCopyLintResult(
      mod.lintCopy(trickyYaml, { codeCommentStyle: "hash" }),
    );
    assert.equal(yamlResult.passed, true);
    assert.equal(yamlResult.errorCount, 0);
  });

  it("flags weak filler errors, comment-only narration errors, and soft wordy-filler warnings", async () => {
    const mod = await loadLintModule();

    const weakFiller = parseCopyLintResult(
      mod.lintCopy(
        "This tool allows you to easily deploy. It is designed to help you ship and ensures that your team saves time.",
      ),
    );
    assert.equal(weakFiller.passed, false);
    assert.equal(weakFiller.errorCount, 3);
    assert.ok(
      weakFiller.findings.every((finding) => finding.rule === "no-ai-cadence"),
    );

    const narrationCode = [
      "// Here we parse the incoming JSON payload.",
      "/** This function handles retry timing. */",
      "// Retry after 200ms because the lock releases asynchronously.",
    ].join("\n");
    const commentResult = parseCopyLintResult(
      mod.lintCopy(narrationCode, { codeCommentStyle: "c-style" }),
    );
    assert.equal(commentResult.passed, false);
    assert.deepEqual(
      commentResult.findings.map((finding) => ({
        line: finding.line,
        rule: finding.rule,
      })),
      [
        { line: 1, rule: "no-comment-narration" },
        { line: 2, rule: "no-comment-narration" },
      ],
    );

    const proseWithHereWe = parseCopyLintResult(
      mod.lintCopy("Here we list the default ports.", { isMarkdown: true }),
    );
    assert.equal(proseWithHereWe.passed, true);
    assert.equal(proseWithHereWe.errorCount, 0);

    const wordyNormal = parseCopyLintResult(
      mod.lintCopy("Pass --strict in order to fail on warnings."),
    );
    assert.equal(wordyNormal.passed, true);
    assert.equal(wordyNormal.warningCount, 1);
    assert.equal(wordyNormal.findings[0]?.rule, "no-wordy-filler");
    assert.equal(wordyNormal.findings[0]?.suggestion, "to");

    const wordyStrict = parseCopyLintResult(
      mod.lintCopy("Pass --strict in order to fail on warnings.", {
        strict: true,
      }),
    );
    assert.equal(wordyStrict.passed, false);
    assert.equal(wordyStrict.errorCount, 1);
  });

  it("emits stable rule IDs (R01-R12) and flags expanded AI vocabulary, copula/antithesis, emojis, chatbot phrases, curly quotes, and trailing -ing fluff", async () => {
    const mod = await loadLintModule();

    const vocabAndMetaphors = parseCopyLintResult(
      mod.lintCopy(
        "Additionally, this crucial, pivotal, vibrant landscape is a testament that will enhance, foster, showcase, and underscore our north star flywheel nexus.",
      ),
    );
    assert.equal(vocabAndMetaphors.passed, false);
    assert.equal(vocabAndMetaphors.errorCount, 13);
    assert.ok(
      vocabAndMetaphors.findings.every(
        (finding) =>
          finding.ruleId === "R04" && finding.rule === "no-inflated-vocabulary",
      ),
    );

    const cadenceExpanded = parseCopyLintResult(
      mod.lintCopy(
        "It is not just fast, but reliable. The CLI stands as a guard and boasts zero deps.",
      ),
    );
    assert.equal(cadenceExpanded.passed, false);
    assert.equal(cadenceExpanded.errorCount, 3);
    assert.ok(
      cadenceExpanded.findings.every(
        (finding) =>
          finding.ruleId === "R05" && finding.rule === "no-ai-cadence",
      ),
    );

    const emojis = parseCopyLintResult(
      mod.lintCopy("Ship faster 🚀 with ✨ clean builds ⚠️ and zero fluff 🔥."),
    );
    assert.equal(emojis.passed, false);
    assert.equal(emojis.errorCount, 4);
    assert.ok(
      emojis.findings.every(
        (finding) =>
          finding.ruleId === "R03" && finding.rule === "no-decorative-emoji",
      ),
    );

    const legalSymbolsSafe = parseCopyLintResult(
      mod.lintCopy("Copyright © 2026 Acme® Tool™ ✔ 10 × 20."),
    );
    assert.equal(legalSymbolsSafe.passed, true);
    assert.equal(legalSymbolsSafe.errorCount, 0);

    const chatbot = parseCopyLintResult(
      mod.lintCopy(
        "Great question! Run pnpm test. Feel free to reply, and I hope this helps!",
      ),
    );
    assert.equal(chatbot.passed, false);
    assert.equal(chatbot.errorCount, 3);
    assert.ok(
      chatbot.findings.every(
        (finding) =>
          finding.ruleId === "R06" && finding.rule === "no-chatbot-filler",
      ),
    );

    const midSentenceCertainlySafe = parseCopyLintResult(
      mod.lintCopy("This check is certainly faster than a full rebuild."),
    );
    assert.equal(midSentenceCertainlySafe.passed, true);

    const curlyNormal = parseCopyLintResult(
      mod.lintCopy("Use “plain” text and don’t add fluff."),
    );
    assert.equal(curlyNormal.passed, true);
    assert.equal(curlyNormal.warningCount, 3);
    assert.ok(
      curlyNormal.findings.every(
        (finding) =>
          finding.ruleId === "R09" && finding.rule === "no-curly-quotes",
      ),
    );

    const curlyStrict = parseCopyLintResult(
      mod.lintCopy("Use “plain” text.", { strict: true }),
    );
    assert.equal(curlyStrict.passed, false);
    assert.equal(curlyStrict.errorCount, 2);

    const maskedCodeQuotesAndEmoji = parseCopyLintResult(
      mod.lintCopy("Run `echo “🚀”` and check the exit code.", {
        isMarkdown: true,
        strict: true,
      }),
    );
    assert.equal(maskedCodeQuotesAndEmoji.passed, true);
    assert.equal(maskedCodeQuotesAndEmoji.errorCount, 0);

    const trailingIngNormal = parseCopyLintResult(
      mod.lintCopy(
        "The cache stores 60s entries, ensuring fast reads and, highlighting low latency.",
      ),
    );
    assert.equal(trailingIngNormal.passed, true);
    assert.equal(trailingIngNormal.warningCount, 2);
    assert.ok(
      trailingIngNormal.findings.every(
        (finding) =>
          finding.ruleId === "R11" && finding.rule === "no-trailing-ing",
      ),
    );

    const trailingIngStrict = parseCopyLintResult(
      mod.lintCopy("The cache stores 60s entries, ensuring fast reads.", {
        strict: true,
      }),
    );
    assert.equal(trailingIngStrict.passed, false);
    assert.equal(trailingIngStrict.errorCount, 1);

    const normalGerundSafe = parseCopyLintResult(
      mod.lintCopy("Enabling strict mode catches warnings right away.", {
        strict: true,
      }),
    );
    assert.equal(normalGerundSafe.passed, true);

    const cliHuman = spawnSync(
      process.execPath,
      [LINT_SCRIPT_PATH, "--text", "Ship faster 🚀"],
      { encoding: "utf8" },
    );
    assert.equal(cliHuman.status, 1);
    assert.match(cliHuman.stdout, /\[R03\/no-decorative-emoji\]/);
  });

  it("treats long sentences as warnings by default and errors under strict mode", async () => {
    const mod = await loadLintModule();
    const wordySentence =
      "This button saves every change you made to your account settings across all open tabs and sends an email confirmation right away to your team admin.";

    const normal = parseCopyLintResult(mod.lintCopy(wordySentence));
    assert.equal(normal.passed, true);
    assert.equal(normal.errorCount, 0);
    assert.equal(normal.warningCount, 1);
    assert.equal(normal.findings[0]?.rule, "long-sentence");

    const strict = parseCopyLintResult(
      mod.lintCopy(wordySentence, { strict: true }),
    );
    assert.equal(strict.passed, false);
    assert.equal(strict.errorCount, 1);
    assert.equal(strict.warningCount, 0);
  });

  it("ignores markdown frontmatter, fenced code, inline code, and URLs while preserving line numbers", async () => {
    const mod = await loadLintModule();
    const markdown = [
      "---",
      "title: Elevate — seamless frontmatter",
      "---",
      "",
      "Use `elevate` or `—` only when citing code: https://example.com/elevate--seamless",
      "",
      "```ts",
      "const note = 'Elevate your seamless synergy — oops!!';",
      "```",
      "",
      "Real copy on line 11 should not elevate claims.",
    ].join("\n");

    const result = parseCopyLintResult(
      mod.lintCopy(markdown, { isMarkdown: true }),
    );
    assert.equal(result.passed, false);
    assert.equal(result.errorCount, 1);
    assert.equal(result.findings[0]?.line, 11);
    assert.equal(result.findings[0]?.match, "elevate");
  });

  it("ignores list-indented fenced code blocks and relative markdown link destinations while linting visible link text", async () => {
    const mod = await loadLintModule();
    const markdown = [
      "1. Run the command:",
      "   ```bash",
      '   echo "Elevate your seamless synergy — oops!!"',
      "   ```",
      "2. Read [setup guide](./docs/seamless-harness.md) before starting.",
      "3. Click [Elevate workspace](./docs/setup.md) next.",
    ].join("\n");

    const result = parseCopyLintResult(
      mod.lintCopy(markdown, { isMarkdown: true }),
    );
    assert.equal(result.passed, false);
    assert.equal(result.errorCount, 1);
    assert.equal(result.findings[0]?.line, 6);
    assert.equal(result.findings[0]?.match, "Elevate");
  });

  it("handles empty/whitespace input and regex metacharacters in project bans safely", async () => {
    const mod = await loadLintModule();

    const empty = parseCopyLintResult(mod.lintCopy("   \n\t\n  "));
    assert.equal(empty.passed, true);
    assert.equal(empty.errorCount, 0);
    assert.equal(empty.warningCount, 0);
    assert.deepEqual(empty.findings, []);

    const regexMetaBan = parseCopyLintResult(
      mod.lintCopy("Get 10x+ speed with our (beta) release.", {
        projectBans: ["10x+", "(beta)"],
      }),
    );
    assert.equal(regexMetaBan.passed, false);
    assert.equal(regexMetaBan.errorCount, 2);
    assert.deepEqual(
      regexMetaBan.findings.map((finding) => finding.match),
      ["10x+", "(beta)"],
    );
  });

  it("honors Allowed Domain Terms and Project-Specific Bans parsed from CONTENT.md", async () => {
    const mod = await loadLintModule();
    const contentMd = [
      "## 4. Ban List & Allowed Exceptions",
      "",
      "### Project-Specific Bans",
      "",
      "- `hub`",
      "- `workspace magic`",
      "",
      "### Allowed Domain Terms",
      "",
      "- `Harness`",
      "- `<example-literal-noun>`",
    ].join("\n");

    const parsed = parseContentRules(mod.parseContentMdRules(contentMd));
    assert.deepEqual(parsed.allowedTerms, ["harness"]);
    assert.deepEqual(parsed.projectBans, ["hub", "workspace magic"]);

    const okWithAllowlist = parseCopyLintResult(
      mod.lintCopy("Connect your Harness account.", {
        allowedTerms: parsed.allowedTerms,
        projectBans: parsed.projectBans,
      }),
    );
    assert.equal(okWithAllowlist.passed, true);

    const failsProjectBan = parseCopyLintResult(
      mod.lintCopy("Open your billing hub now.", {
        allowedTerms: parsed.allowedTerms,
        projectBans: parsed.projectBans,
      }),
    );
    assert.equal(failsProjectBan.passed, false);
    assert.equal(failsProjectBan.findings[0]?.rule, "project-ban-list");
  });

  it("runs end-to-end as a standalone CLI with exit codes 0, 1, and 2", async () => {
    const helpRun = spawnSync(process.execPath, [LINT_SCRIPT_PATH, "--help"], {
      encoding: "utf8",
    });
    assert.equal(helpRun.status, 0);
    assert.match(helpRun.stdout, /Usage:/);

    const passRun = spawnSync(
      process.execPath,
      [LINT_SCRIPT_PATH, "--text", "Save changes", "--json"],
      { encoding: "utf8" },
    );
    assert.equal(passRun.status, 0);
    const passJson = parseCopyLintResult(JSON.parse(passRun.stdout));
    assert.equal(passJson.passed, true);

    const failRun = spawnSync(
      process.execPath,
      [
        LINT_SCRIPT_PATH,
        "--text",
        "Unlock seamless results — today!!",
        "--json",
      ],
      { encoding: "utf8" },
    );
    assert.equal(failRun.status, 1);
    const failJson = parseCopyLintResult(JSON.parse(failRun.stdout));
    assert.equal(failJson.passed, false);
    assert.equal(failJson.errorCount, 4);

    const missingInputRun = spawnSync(process.execPath, [LINT_SCRIPT_PATH], {
      encoding: "utf8",
    });
    assert.equal(missingInputRun.status, 2);
    assert.match(missingInputRun.stderr, /Provide exactly one/);

    const unknownFlagRun = spawnSync(
      process.execPath,
      [LINT_SCRIPT_PATH, "--unknown-flag"],
      { encoding: "utf8" },
    );
    assert.equal(unknownFlagRun.status, 2);

    const bothInputsRun = spawnSync(
      process.execPath,
      [LINT_SCRIPT_PATH, "--text", "Save", "--file", "README.md"],
      { encoding: "utf8" },
    );
    assert.equal(bothInputsRun.status, 2);
    assert.match(bothInputsRun.stderr, /Provide exactly one/);

    const missingFileRun = spawnSync(
      process.execPath,
      [LINT_SCRIPT_PATH, "--file", "does-not-exist-9999.md"],
      { encoding: "utf8" },
    );
    assert.equal(missingFileRun.status, 2);
    assert.match(missingFileRun.stderr, /Error reading --file/);

    const missingContentMdRun = spawnSync(
      process.execPath,
      [
        LINT_SCRIPT_PATH,
        "--text",
        "Save changes",
        "--content-md",
        "missing-content-9999.md",
      ],
      { encoding: "utf8" },
    );
    assert.equal(missingContentMdRun.status, 2);
    assert.match(missingContentMdRun.stderr, /Error reading --content-md/);

    const tempDir = await mkdtemp(path.join(os.tmpdir(), "lint-copy-test-"));
    try {
      const contentPath = path.join(tempDir, "CONTENT.md");
      const targetPath = path.join(tempDir, "screen.md");
      await writeFile(
        contentPath,
        "### Allowed Domain Terms\n- `Harness`\n",
        "utf8",
      );
      await writeFile(targetPath, "# Settings\n\nConnect Harness.\n", "utf8");

      const fileRun = spawnSync(
        process.execPath,
        [
          LINT_SCRIPT_PATH,
          "--file",
          targetPath,
          "--content-md",
          contentPath,
          "--json",
        ],
        { encoding: "utf8" },
      );
      assert.equal(fileRun.status, 0);
      const fileJson = parseCopyLintResult(JSON.parse(fileRun.stdout));
      assert.equal(fileJson.passed, true);

      const tsPath = path.join(tempDir, "cache.ts");
      await writeFile(
        tsPath,
        [
          'const label = "Elevate seamless string";',
          "// Retry once after 200ms when the lock file is busy.",
          "export const retries = 1;",
        ].join("\n"),
        "utf8",
      );
      const cleanCodeRun = spawnSync(
        process.execPath,
        [LINT_SCRIPT_PATH, "--file", tsPath, "--strict", "--json"],
        { encoding: "utf8" },
      );
      assert.equal(cleanCodeRun.status, 0);
      const cleanCodeJson = parseCopyLintResult(
        JSON.parse(cleanCodeRun.stdout),
      );
      assert.equal(cleanCodeJson.passed, true);

      const wordyText =
        "This sentence has ten simple words for threshold check.";
      const maxWordsFail = spawnSync(
        process.execPath,
        [
          LINT_SCRIPT_PATH,
          "--text",
          wordyText,
          "--max-words",
          "5",
          "--strict",
          "--json",
        ],
        { encoding: "utf8" },
      );
      assert.equal(maxWordsFail.status, 1);
      const maxWordsFailJson = parseCopyLintResult(
        JSON.parse(maxWordsFail.stdout),
      );
      assert.equal(maxWordsFailJson.findings[0]?.rule, "long-sentence");

      const maxWordsPass = spawnSync(
        process.execPath,
        [
          LINT_SCRIPT_PATH,
          "--text",
          wordyText,
          "--max-words",
          "12",
          "--strict",
          "--json",
        ],
        { encoding: "utf8" },
      );
      assert.equal(maxWordsPass.status, 0);

      for (const badMax of ["0", "-3", "abc", "12.5"]) {
        const badMaxRun = spawnSync(
          process.execPath,
          [LINT_SCRIPT_PATH, "--text", "Save.", `--max-words=${badMax}`],
          { encoding: "utf8" },
        );
        assert.equal(badMaxRun.status, 2);
        assert.match(
          badMaxRun.stderr,
          /--max-words must be a positive integer/,
        );
      }
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});
