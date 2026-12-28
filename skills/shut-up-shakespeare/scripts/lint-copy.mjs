#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export const INFLATED_VOCABULARY = Object.freeze({
  ameliorate: "improve",
  ameliorates: "improves",
  ameliorated: "improved",
  ameliorating: "improving",
  ascertain: "check",
  ascertains: "checks",
  ascertained: "checked",
  ascertaining: "checking",
  bespoke: "custom",
  cognizant: "aware",
  commence: "start",
  commences: "starts",
  commenced: "started",
  commencing: "starting",
  curate: "pick",
  curates: "picks",
  curated: "picked",
  curating: "picking",
  "cutting-edge": "modern",
  delve: "check",
  delves: "checks",
  delved: "checked",
  delving: "checking",
  effortless: "simple",
  effortlessly: "easily",
  elevate: "improve",
  elevates: "improves",
  elevated: "improved",
  elevating: "improving",
  empower: "help",
  empowers: "helps",
  empowered: "helped",
  empowering: "helping",
  endeavor: "try",
  endeavors: "tries",
  endeavored: "tried",
  endeavoring: "trying",
  facilitate: "help",
  facilitates: "helps",
  facilitated: "helped",
  facilitating: "helping",
  "game-changing": "useful",
  "game-changer": "improvement",
  harness: "use",
  harnesses: "uses",
  harnessed: "used",
  harnessing: "using",
  holistic: "full",
  leverage: "use",
  leverages: "uses",
  leveraged: "used",
  leveraging: "using",
  orchestrate: "coordinate",
  orchestrates: "coordinates",
  orchestrated: "coordinated",
  orchestrating: "coordinating",
  paradigm: "model",
  paradigms: "models",
  realm: "area",
  realms: "areas",
  revolutionize: "improve",
  revolutionizes: "improves",
  revolutionized: "improved",
  revolutionizing: "improving",
  robust: "reliable",
  seamless: "smooth",
  seamlessly: "smoothly",
  spearhead: "lead",
  spearheads: "leads",
  spearheaded: "led",
  spearheading: "leading",
  streamline: "simplify",
  streamlines: "simplifies",
  streamlined: "simplified",
  streamlining: "simplifying",
  supercharge: "speed up",
  supercharges: "speeds up",
  supercharged: "sped up",
  supercharging: "speeding up",
  synergy: "teamwork",
  synergies: "teamwork",
  tapestry: "mix",
  unlock: "open",
  unlocks: "opens",
  unlocked: "opened",
  unlocking: "opening",
  utilize: "use",
  utilizes: "uses",
  utilized: "used",
  utilizing: "using",
});

const AI_CADENCE_PATTERNS = [
  {
    pattern:
      /\bnot\s+just\b[^.!?\n]{1,60}\b(?:it(?:'s|’s|\s+is)|but\s+also)\b/gi,
    message:
      'Avoid "not just X, it\'s Y" hype phrasing; state the fact directly.',
  },
  {
    pattern: /\bmore\s+than\s+just\b/gi,
    message:
      'Avoid "more than just" filler; state what the product does directly.',
  },
  {
    pattern: /\bin\s+today(?:'s|’s)\s+fast-paced\b/gi,
    message: "Cut generic filler opener; start with the concrete user need.",
  },
  {
    pattern: /\btake\s+your\b[^.!?\n]{1,40}\bto\s+the\s+next\s+level\b/gi,
    message: "Cut cliché hype phrasing; name the exact outcome.",
  },
  {
    pattern: /\bsay\s+goodbye\s+to\b/gi,
    message: 'Cut "say goodbye to" sales cliché; state what changes plainly.',
  },
  {
    pattern: /\b(?:oops|whoops|whoopsie)\s*!/gi,
    message: "Avoid cute error fillers; explain what failed and how to fix it.",
  },
];

const DASH_PATTERNS = [
  {
    pattern: /\u2014/g,
    message: "Avoid em-dashes (—). Use a period, comma, colon, or parentheses.",
  },
  {
    pattern: / \u2013 /g,
    message:
      "Avoid spaced en-dashes ( – ) as sentence breaks. Use a period, comma, or colon.",
  },
  {
    pattern: / -- /g,
    message:
      "Avoid double-hyphen dashes ( -- ) as sentence breaks. Use a period, comma, or colon.",
  },
];

const DEFAULT_MAX_SENTENCE_WORDS = 25;

const HELP_TEXT = [
  "lint-copy.mjs - Zero-dependency plain-English UI copy linter (shut-up-shakespeare)",
  "",
  "Usage:",
  '  node lint-copy.mjs --text "Save changes"',
  "  node lint-copy.mjs --file path/to/copy.md [--content-md CONTENT.md] [--strict] [--json]",
  "",
  "Options:",
  "  --text <string>      Lint an inline string",
  "  --file <path>        Lint a UTF-8 text or markdown file",
  "  --content-md <path>  Load Allowed Domain Terms and Project-Specific Bans from CONTENT.md",
  "  --strict             Treat warnings (long sentences, hype exclamations) as errors",
  "  --json               Emit machine-readable JSON output",
  "  -h, --help           Show this help message",
].join("\n");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskSpan(raw) {
  return raw.replace(/[^\n]/g, " ");
}

/**
 * Replaces YAML frontmatter, fenced code blocks, inline code spans, and URLs
 * with spaces of equal length so line and column numbers stay exact.
 */
export function stripIgnoredSpans(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  let output = input.replace(/\r\n/g, "\n");

  if (isMarkdown) {
    output = output.replace(/^---\n[\s\S]*?\n---(?=\n|$)/, (match) =>
      maskSpan(match),
    );
    output = output.replace(
      /^([ \t]*)([`~]{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm,
      (match) => maskSpan(match),
    );
    output = output.replace(/`[^`\n]+`/g, (match) => maskSpan(match));
    output = output.replace(
      /(\[[^\]]*\]\()([^)\n]+)(\))/g,
      (_full, prefix, target, suffix) =>
        `${prefix}${maskSpan(target)}${suffix}`,
    );
  }

  output = output.replace(/https?:\/\/[^\s)>"']+/gi, (match) =>
    maskSpan(match),
  );
  return output;
}

/**
 * Extracts backticked or bulleted terms from a named ### subsection inside CONTENT.md.
 */
function extractSectionTerms(markdown, headingTitle) {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const headingRegex = new RegExp(
    `^###\\s+${escapeRegExp(headingTitle)}\\s*$`,
    "im",
  );
  const match = headingRegex.exec(normalized);
  if (!match) {
    return [];
  }

  const afterHeading = normalized.slice(match.index + match[0].length);
  const nextHeadingMatch = /^#{1,3}\s+/m.exec(afterHeading);
  const sectionBody = nextHeadingMatch
    ? afterHeading.slice(0, nextHeadingMatch.index)
    : afterHeading;

  const terms = new Set();
  for (const line of sectionBody.split("\n")) {
    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (!bulletMatch) {
      continue;
    }
    const content = bulletMatch[1].trim();
    if (content.startsWith("<") && content.endsWith(">")) {
      continue;
    }
    const backtickMatches = [...content.matchAll(/`([^`]+)`/g)];
    if (backtickMatches.length > 0) {
      for (const tick of backtickMatches) {
        const term = tick[1].trim().toLowerCase();
        if (term.length > 0 && !(term.startsWith("<") && term.endsWith(">"))) {
          terms.add(term);
        }
      }
    } else if (content.length > 0) {
      terms.add(content.toLowerCase());
    }
  }

  return [...terms];
}

export function parseContentMdRules(markdown) {
  return {
    allowedTerms: extractSectionTerms(markdown, "Allowed Domain Terms"),
    projectBans: extractSectionTerms(markdown, "Project-Specific Bans"),
  };
}

function indexToLineColumn(text, index) {
  const prefix = text.slice(0, index);
  const lines = prefix.split("\n");
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

function buildWordRegex(terms) {
  if (terms.length === 0) {
    return null;
  }
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  return new RegExp(
    `(?<![\\p{L}\\p{N}_-])(?:${sorted.map(escapeRegExp).join("|")})(?![\\p{L}\\p{N}_-])`,
    "giu",
  );
}

/**
 * Lints plain text or markdown UI copy against shut-up-shakespeare rules.
 */
export function lintCopy(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  const strict = options.strict ?? false;
  const maxSentenceWords =
    options.maxSentenceWords ?? DEFAULT_MAX_SENTENCE_WORDS;
  const allowedSet = new Set(
    (options.allowedTerms ?? []).map((term) => term.trim().toLowerCase()),
  );
  const projectBans = (options.projectBans ?? [])
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length > 0 && !allowedSet.has(term));

  const cleaned = stripIgnoredSpans(input, { isMarkdown });
  const findings = [];

  const pushFinding = (finding) => {
    const severity =
      strict && finding.severity === "warning" ? "error" : finding.severity;
    findings.push({ ...finding, severity });
  };

  for (const { pattern, message } of DASH_PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(cleaned)) !== null) {
      const { line, column } = indexToLineColumn(cleaned, match.index);
      pushFinding({
        rule: "no-em-dash",
        severity: "error",
        line,
        column,
        match: match[0],
        message,
      });
    }
  }

  const activeInflatedWords = Object.keys(INFLATED_VOCABULARY).filter(
    (word) => !allowedSet.has(word),
  );
  const inflatedRegex = buildWordRegex(activeInflatedWords);
  if (inflatedRegex) {
    let match;
    while ((match = inflatedRegex.exec(cleaned)) !== null) {
      const normalized = match[0].toLowerCase();
      const suggestion = INFLATED_VOCABULARY[normalized];
      const { line, column } = indexToLineColumn(cleaned, match.index);
      pushFinding({
        rule: "no-inflated-vocabulary",
        severity: "error",
        line,
        column,
        match: match[0],
        message: `Replace inflated or AI-cliché word "${match[0]}" with a plainer word.`,
        ...(suggestion ? { suggestion } : {}),
      });
    }
  }

  const projectBanRegex = buildWordRegex(projectBans);
  if (projectBanRegex) {
    let match;
    while ((match = projectBanRegex.exec(cleaned)) !== null) {
      const { line, column } = indexToLineColumn(cleaned, match.index);
      pushFinding({
        rule: "project-ban-list",
        severity: "error",
        line,
        column,
        match: match[0],
        message: `Term "${match[0]}" is banned by project CONTENT.md.`,
      });
    }
  }

  for (const { pattern, message } of AI_CADENCE_PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(cleaned)) !== null) {
      const { line, column } = indexToLineColumn(cleaned, match.index);
      pushFinding({
        rule: "no-ai-cadence",
        severity: "error",
        line,
        column,
        match: match[0],
        message,
      });
    }
  }

  const multiExclamationRegex = /!{2,}/g;
  let exclMatch;
  while ((exclMatch = multiExclamationRegex.exec(cleaned)) !== null) {
    const { line, column } = indexToLineColumn(cleaned, exclMatch.index);
    pushFinding({
      rule: "no-hype-exclamation",
      severity: "error",
      line,
      column,
      match: exclMatch[0],
      message: "Avoid repeated exclamation marks in UI copy.",
    });
  }

  const lines = cleaned.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const lineText = lines[i];
    const trimmed = lineText.trim();
    if (trimmed.length === 0) {
      continue;
    }
    if (isMarkdown && /^(?:#{1,6}\s|\|)/.test(trimmed)) {
      continue;
    }
    const sentences = trimmed
      .split(/(?<=[.!?])\s+/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    for (const sentence of sentences) {
      const words =
        sentence.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
      if (words.length > maxSentenceWords) {
        pushFinding({
          rule: "long-sentence",
          severity: "warning",
          line: i + 1,
          column: Math.max(1, lineText.indexOf(sentence) + 1),
          match: sentence.slice(0, 60),
          message: `Sentence has ${words.length} words (target <= ${maxSentenceWords} words for plain UI copy).`,
        });
      }
    }
  }

  findings.sort((a, b) => a.line - b.line || a.column - b.column);

  const errorCount = findings.filter(
    (item) => item.severity === "error",
  ).length;
  const warningCount = findings.filter(
    (item) => item.severity === "warning",
  ).length;

  return {
    passed: errorCount === 0,
    errorCount,
    warningCount,
    findings,
  };
}

export function formatLintResult(result, sourceLabel = "input") {
  if (result.findings.length === 0) {
    return `PASS [${sourceLabel}] 0 errors, 0 warnings`;
  }

  const header = result.passed
    ? `PASS [${sourceLabel}] 0 errors, ${result.warningCount} warning(s)`
    : `FAIL [${sourceLabel}] ${result.errorCount} error(s), ${result.warningCount} warning(s)`;

  const lines = [header];
  for (const finding of result.findings) {
    const icon = finding.severity === "error" ? "x" : "!";
    const suggestionSuffix = finding.suggestion
      ? ` (try: "${finding.suggestion}")`
      : "";
    lines.push(
      `  ${icon} ${finding.line}:${finding.column} [${finding.rule}] ${finding.message}${suggestionSuffix}`,
    );
  }
  return lines.join("\n");
}

async function runCli(argv) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        text: { type: "string" },
        file: { type: "string" },
        "content-md": { type: "string" },
        strict: { type: "boolean", default: false },
        json: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
      allowPositionals: false,
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}\n`);
    console.error(HELP_TEXT);
    return 2;
  }

  if (values.help) {
    console.log(HELP_TEXT);
    return 0;
  }

  const hasText = values.text !== undefined;
  const hasFile = values.file !== undefined;
  if (hasText === hasFile) {
    console.error("Error: Provide exactly one of --text or --file.");
    return 2;
  }

  let allowedTerms = [];
  let projectBans = [];
  if (values["content-md"] !== undefined) {
    try {
      const contentRaw = await readFile(
        path.resolve(process.cwd(), values["content-md"]),
        "utf8",
      );
      ({ allowedTerms, projectBans } = parseContentMdRules(contentRaw));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Error reading --content-md: ${message}`);
      return 2;
    }
  }

  let inputText;
  let isMarkdown = false;
  let sourceLabel = "inline";

  if (hasFile) {
    const resolvedFile = path.resolve(process.cwd(), values.file);
    try {
      inputText = await readFile(resolvedFile, "utf8");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Error reading --file: ${message}`);
      return 2;
    }
    const ext = path.extname(resolvedFile).toLowerCase();
    isMarkdown = ext === ".md" || ext === ".mdx";
    sourceLabel = values.file;
  } else {
    inputText = values.text;
  }

  const result = lintCopy(inputText, {
    isMarkdown,
    strict: values.strict,
    allowedTerms,
    projectBans,
  });

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatLintResult(result, sourceLabel));
  }

  return result.passed ? 0 : 1;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
