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
  {
    pattern:
      /\bit(?:'s|’s|\s+is)\s+(?:worth|important)\s+(?:to\s+note|noting)\b/gi,
    message: "Cut throat-clearing filler; state the point directly.",
  },
  {
    pattern: /\bit\s+should\s+be\s+noted\b/gi,
    message: "Cut passive throat-clearing; state the point directly.",
  },
  {
    pattern:
      /\bin\s+this\s+(?:section|guide|document|article),?\s+we\s+(?:will|explore|cover|discuss)\b/gi,
    message: "Cut meta intro filler; go straight to the content.",
  },
  {
    pattern: /\blet(?:'s|’s)\s+(?:dive|delve|explore)\b/gi,
    message: "Cut conversational filler; start with the concrete step or fact.",
  },
  {
    pattern: /\b(?:in\s+conclusion|to\s+summarize)\b/gi,
    message:
      "Cut formulaic wrap-up filler; end with the final fact or next step.",
  },
  {
    pattern: /\b(?:serves|acts)\s+as\s+a\b/gi,
    message:
      'Replace wordy "serves/acts as a" filler with "is a" or a direct verb.',
  },
  {
    pattern: /\bcomprehensive\s+(?:guide|overview|solution|suite)\b/gi,
    message: 'Cut vague "comprehensive" hype; name what it actually covers.',
  },
  {
    pattern: /\bplays?\s+a\s+(?:crucial|pivotal|vital|key)\s+role\b/gi,
    message: "Cut vague importance filler; state what it actually does.",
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

const C_STYLE_COMMENT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".go",
  ".rs",
  ".css",
  ".scss",
  ".java",
  ".c",
  ".cpp",
  ".cc",
  ".h",
  ".hpp",
  ".swift",
  ".kt",
]);

const HASH_COMMENT_EXTENSIONS = new Set([
  ".py",
  ".sh",
  ".bash",
  ".zsh",
  ".rb",
  ".yml",
  ".yaml",
  ".toml",
]);

const REGEX_PRECEDING_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "typeof",
  "void",
  "delete",
  "in",
  "of",
  "new",
  "yield",
  "await",
  "else",
]);

const REGEX_PRECEDING_CHARS = new Set([
  "(",
  "[",
  "{",
  ",",
  ";",
  ":",
  "=",
  "!",
  "?",
  "&",
  "|",
  "^",
  "~",
  "+",
  "-",
  "*",
  "%",
  "<",
  ">",
]);

const DIRECTIVE_LINE_REGEX =
  /^[ \t]*(?:@(?:ts-expect-error|ts-ignore|ts-nocheck|ts-check)\b|eslint-(?:disable|enable)(?:-next-line|-line)?\b|eslint-env\b|prettier-ignore\b|biome-ignore\b|oxlint-disable\b|(?:istanbul|c8|v8)\s+ignore\b|noqa\b|type:\s*ignore\b|pylint:|mypy:|pyright:|fmt:\s*(?:off|on)\b|pragma:\s*no\s*cover\b|nolint\b|go:[a-z]+|clippy::|SPDX-License-Identifier:|Copyright\b).*$/gim;

const JSDOC_INLINE_LINK_REGEX =
  /\{@(?:link|linkcode|linkplain|tutorial)\s+[^}\n]+\}/gi;

const JSDOC_TAG_REGEX =
  /@(?:param|returns?|throws|template|type|typedef|property|prop|see|deprecated|example|override|readonly|private|protected|public|internal|default|since|author)\b(?:[ \t]+\{[^}\n]+\})?/gi;

const DEFAULT_MAX_SENTENCE_WORDS = 25;

const HELP_TEXT = [
  "lint-copy.mjs - Zero-dependency plain-English anti-slop linter (shut-up-shakespeare)",
  "",
  "Usage:",
  '  node lint-copy.mjs --text "Save changes"',
  "  node lint-copy.mjs --file path/to/file [--content-md CONTENT.md] [--max-words 25] [--strict] [--json]",
  "",
  "Options:",
  "  --text <string>      Lint an inline string",
  "  --file <path>        Lint a UTF-8 text, Markdown, or source code file (extracts comments)",
  "  --content-md <path>  Load Allowed Domain Terms and Project-Specific Bans from CONTENT.md",
  "  --max-words <n>      Override sentence word warning threshold (default: 25)",
  "  --strict             Treat warnings (long sentences) as errors",
  "  --json               Emit machine-readable JSON output",
  "  -h, --help           Show this help message",
].join("\n");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskSpan(raw) {
  return raw.replace(/[^\n]/g, " ");
}

function isIdentChar(ch) {
  return (
    (ch >= "a" && ch <= "z") ||
    (ch >= "A" && ch <= "Z") ||
    (ch >= "0" && ch <= "9") ||
    ch === "_" ||
    ch === "$"
  );
}

/**
 * Maps common source code extensions to their comment syntax family.
 */
export function detectCodeCommentStyle(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (C_STYLE_COMMENT_EXTENSIONS.has(ext)) {
    return "c-style";
  }
  if (HASH_COMMENT_EXTENSIONS.has(ext)) {
    return "hash";
  }
  return null;
}

function maskCommentNoise(commentText) {
  let output = commentText;
  output = output.replace(DIRECTIVE_LINE_REGEX, (match) => maskSpan(match));
  output = output.replace(JSDOC_INLINE_LINK_REGEX, (match) => maskSpan(match));
  output = output.replace(JSDOC_TAG_REGEX, (match) => maskSpan(match));
  output = output.replace(/`[^`\n]+`/g, (match) => maskSpan(match));
  output = output.replace(/https?:\/\/[^\s)>"']+/gi, (match) =>
    maskSpan(match),
  );
  return output;
}

function extractCStyleComments(text) {
  const out = [];
  const templateBraceStack = [];
  let i = 0;
  let regexAllowed = true;
  let inTemplateText = false;

  const pushMask = (ch) => {
    out.push(ch === "\n" ? "\n" : " ");
  };

  while (i < text.length) {
    if (inTemplateText) {
      const ch = text[i];
      if (ch === "\\" && i + 1 < text.length) {
        pushMask(ch);
        pushMask(text[i + 1]);
        i += 2;
        continue;
      }
      if (ch === "`") {
        pushMask(ch);
        i += 1;
        inTemplateText = false;
        regexAllowed = false;
        continue;
      }
      if (ch === "$" && text[i + 1] === "{") {
        pushMask(ch);
        pushMask(text[i + 1]);
        i += 2;
        templateBraceStack.push(0);
        inTemplateText = false;
        regexAllowed = true;
        continue;
      }
      pushMask(ch);
      i += 1;
      continue;
    }

    const ch = text[i];
    const next = text[i + 1];

    if (ch === "/" && next === "/") {
      out.push(" ", " ");
      i += 2;
      if (text[i] === "/") {
        out.push(" ");
        i += 1;
      }
      while (i < text.length && text[i] !== "\n") {
        out.push(text[i]);
        i += 1;
      }
      continue;
    }

    if (ch === "/" && next === "*") {
      out.push(" ", " ");
      i += 2;
      if (text[i] === "*" && text[i + 1] !== "/") {
        out.push(" ");
        i += 1;
      }
      let atLineStart = false;
      while (i < text.length) {
        if (text[i] === "*" && text[i + 1] === "/") {
          out.push(" ", " ");
          i += 2;
          break;
        }
        if (text[i] === "\n") {
          out.push("\n");
          i += 1;
          atLineStart = true;
          continue;
        }
        if (atLineStart) {
          if (text[i] === " " || text[i] === "\t") {
            out.push(" ");
            i += 1;
            continue;
          }
          if (text[i] === "*") {
            out.push(" ");
            i += 1;
            atLineStart = false;
            continue;
          }
          atLineStart = false;
        }
        out.push(text[i]);
        i += 1;
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      pushMask(ch);
      i += 1;
      while (i < text.length) {
        const cur = text[i];
        if (cur === "\\" && i + 1 < text.length) {
          pushMask(cur);
          pushMask(text[i + 1]);
          i += 2;
          continue;
        }
        pushMask(cur);
        i += 1;
        if (cur === quote || cur === "\n") {
          break;
        }
      }
      regexAllowed = false;
      continue;
    }

    if (ch === "`") {
      pushMask(ch);
      i += 1;
      inTemplateText = true;
      continue;
    }

    // Skip single-line JS/TS regex literals so embedded slashes never look like comments.
    if (ch === "/" && regexAllowed) {
      let j = i + 1;
      let inCharClass = false;
      let closed = false;
      while (j < text.length && text[j] !== "\n") {
        if (text[j] === "\\" && j + 1 < text.length && text[j + 1] !== "\n") {
          j += 2;
          continue;
        }
        if (text[j] === "[") {
          inCharClass = true;
        } else if (text[j] === "]") {
          inCharClass = false;
        } else if (text[j] === "/" && !inCharClass) {
          closed = true;
          j += 1;
          break;
        }
        j += 1;
      }
      if (closed) {
        while (i < j) {
          pushMask(text[i]);
          i += 1;
        }
        regexAllowed = false;
        continue;
      }
    }

    if (ch === "{" && templateBraceStack.length > 0) {
      templateBraceStack[templateBraceStack.length - 1] += 1;
      pushMask(ch);
      i += 1;
      regexAllowed = true;
      continue;
    }

    if (ch === "}" && templateBraceStack.length > 0) {
      const depth = templateBraceStack[templateBraceStack.length - 1];
      pushMask(ch);
      i += 1;
      if (depth === 0) {
        templateBraceStack.pop();
        inTemplateText = true;
      } else {
        templateBraceStack[templateBraceStack.length - 1] = depth - 1;
        regexAllowed = true;
      }
      continue;
    }

    if (isIdentChar(ch)) {
      const start = i;
      while (i < text.length && isIdentChar(text[i])) {
        pushMask(text[i]);
        i += 1;
      }
      const word = text.slice(start, i);
      regexAllowed = REGEX_PRECEDING_KEYWORDS.has(word);
      continue;
    }

    if (ch !== " " && ch !== "\t" && ch !== "\n" && ch !== "\r") {
      regexAllowed = REGEX_PRECEDING_CHARS.has(ch);
    }
    pushMask(ch);
    i += 1;
  }

  return out.join("");
}

function extractHashComments(text) {
  const out = [];
  let i = 0;

  const pushMask = (ch) => {
    out.push(ch === "\n" ? "\n" : " ");
  };

  if (text.startsWith("#!")) {
    while (i < text.length && text[i] !== "\n") {
      out.push(" ");
      i += 1;
    }
  }

  while (i < text.length) {
    const ch = text[i];

    if (
      (ch === '"' || ch === "'") &&
      text[i + 1] === ch &&
      text[i + 2] === ch
    ) {
      const quote = ch;
      pushMask(text[i]);
      pushMask(text[i + 1]);
      pushMask(text[i + 2]);
      i += 3;
      while (i < text.length) {
        if (text[i] === "\\" && i + 1 < text.length) {
          pushMask(text[i]);
          pushMask(text[i + 1]);
          i += 2;
          continue;
        }
        if (
          text[i] === quote &&
          text[i + 1] === quote &&
          text[i + 2] === quote
        ) {
          pushMask(text[i]);
          pushMask(text[i + 1]);
          pushMask(text[i + 2]);
          i += 3;
          break;
        }
        pushMask(text[i]);
        i += 1;
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      pushMask(ch);
      i += 1;
      while (i < text.length) {
        const cur = text[i];
        if (cur === "\\" && i + 1 < text.length) {
          pushMask(cur);
          pushMask(text[i + 1]);
          i += 2;
          continue;
        }
        pushMask(cur);
        i += 1;
        if (cur === quote || cur === "\n") {
          break;
        }
      }
      continue;
    }

    if (
      (ch === "h" || ch === "H") &&
      /^https?:\/\//i.test(text.slice(i, i + 8))
    ) {
      while (i < text.length && !/[\s"'`<>()]/.test(text[i])) {
        pushMask(text[i]);
        i += 1;
      }
      continue;
    }

    if (ch === "#") {
      out.push(" ");
      i += 1;
      while (i < text.length && text[i] !== "\n") {
        out.push(text[i]);
        i += 1;
      }
      continue;
    }

    pushMask(ch);
    i += 1;
  }

  return out.join("");
}

/**
 * Extracts code comments while masking non-comment code with spaces to keep line/column offsets exact.
 */
export function extractCodeComments(input, style) {
  const normalized = input.replace(/\r\n/g, "\n");
  if (style === "c-style") {
    return maskCommentNoise(extractCStyleComments(normalized));
  }
  if (style === "hash") {
    return maskCommentNoise(extractHashComments(normalized));
  }
  return normalized;
}

/**
 * Replaces YAML frontmatter, fenced code blocks, inline code spans, and URLs
 * with equal-length spaces so line and column numbers stay exact.
 */
export function stripIgnoredSpans(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  const codeCommentStyle = options.codeCommentStyle ?? null;
  let output = input.replace(/\r\n/g, "\n");

  if (codeCommentStyle !== null) {
    return extractCodeComments(output, codeCommentStyle);
  }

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
 * Lints plain text, Markdown, or source code comments against shut-up-shakespeare rules.
 */
export function lintCopy(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  const codeCommentStyle = options.codeCommentStyle ?? null;
  const strict = options.strict ?? false;
  const maxSentenceWords =
    options.maxSentenceWords ?? DEFAULT_MAX_SENTENCE_WORDS;
  const allowedSet = new Set(
    (options.allowedTerms ?? []).map((term) => term.trim().toLowerCase()),
  );
  const projectBans = (options.projectBans ?? [])
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length > 0 && !allowedSet.has(term));

  const cleaned = stripIgnoredSpans(input, { isMarkdown, codeCommentStyle });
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
      message: "Avoid repeated exclamation marks.",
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
          message: `Sentence has ${words.length} words (target <= ${maxSentenceWords} words).`,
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
        "max-words": { type: "string" },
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

  let maxSentenceWords = DEFAULT_MAX_SENTENCE_WORDS;
  if (values["max-words"] !== undefined) {
    if (!/^[1-9]\d*$/.test(values["max-words"])) {
      console.error("Error: --max-words must be a positive integer.");
      return 2;
    }
    maxSentenceWords = Number.parseInt(values["max-words"], 10);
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
  let codeCommentStyle = null;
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
    codeCommentStyle = isMarkdown ? null : detectCodeCommentStyle(resolvedFile);
    sourceLabel = values.file;
  } else {
    inputText = values.text;
  }

  const result = lintCopy(inputText, {
    isMarkdown,
    codeCommentStyle,
    maxSentenceWords,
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
