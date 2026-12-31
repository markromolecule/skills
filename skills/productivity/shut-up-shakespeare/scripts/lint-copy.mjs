#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

// Stable rule IDs shared with references/rules.md (never renumber; retired rules leave a gap).
export const RULE_IDS = Object.freeze({
  "no-em-dash": "R01",
  "no-hype-exclamation": "R02",
  "no-decorative-emoji": "R03",
  "no-inflated-vocabulary": "R04",
  "no-ai-cadence": "R05",
  "no-chatbot-filler": "R06",
  "no-comment-narration": "R07",
  "project-ban-list": "R08",
  "no-curly-quotes": "R09",
  "no-wordy-filler": "R10",
  "no-trailing-ing": "R11",
  "long-sentence": "R12",
});

// Compact [bannedForms, plainSuggestions] table expanded into a flat lookup map.
const VOCAB_FAMILIES = [
  ["additionally", "also"],
  [
    "ameliorate|ameliorates|ameliorated|ameliorating",
    "improve|improves|improved|improving",
  ],
  [
    "ascertain|ascertains|ascertained|ascertaining",
    "check|checks|checked|checking",
  ],
  ["bespoke", "custom"],
  ["best-in-class", "strong"],
  ["cognizant", "aware"],
  ["commence|commences|commenced|commencing", "start|starts|started|starting"],
  ["crucial", "important"],
  ["curate|curates|curated|curating", "pick|picks|picked|picking"],
  ["cutting-edge", "modern"],
  ["delve|delves|delved|delving", "check|checks|checked|checking"],
  ["effortless|effortlessly", "simple|easily"],
  [
    "elevate|elevates|elevated|elevating",
    "improve|improves|improved|improving",
  ],
  ["empower|empowers|empowered|empowering", "help|helps|helped|helping"],
  ["endeavor|endeavors|endeavored|endeavoring", "try|tries|tried|trying"],
  [
    "enhance|enhances|enhanced|enhancing",
    "improve|improves|improved|improving",
  ],
  [
    "facilitate|facilitates|facilitated|facilitating",
    "help|helps|helped|helping",
  ],
  ["flywheel|flywheels", "loop|loops"],
  [
    "foster|fosters|fostered|fostering",
    "support|supports|supported|supporting",
  ],
  ["game-changing|game-changer", "useful|improvement"],
  ["groundbreaking", "new"],
  ["harness|harnesses|harnessed|harnessing", "use|uses|used|using"],
  ["holistic", "full"],
  ["industry-leading", "proven"],
  ["landscape|landscapes", "market|markets"],
  ["leverage|leverages|leveraged|leveraging", "use|uses|used|using"],
  ["next-generation", "new"],
  ["nexus", "link"],
  ["north star", "goal"],
  [
    "orchestrate|orchestrates|orchestrated|orchestrating",
    "coordinate|coordinates|coordinated|coordinating",
  ],
  ["paradigm|paradigms", "model|models"],
  ["pivotal", "important"],
  ["powerful", "capable"],
  ["realm|realms", "area|areas"],
  [
    "revolutionize|revolutionizes|revolutionized|revolutionizing",
    "improve|improves|improved|improving",
  ],
  ["robust", "reliable"],
  ["seamless|seamlessly", "smooth|smoothly"],
  ["showcase|showcases|showcased|showcasing", "show|shows|showed|showing"],
  ["spearhead|spearheads|spearheaded|spearheading", "lead|leads|led|leading"],
  ["state-of-the-art", "modern"],
  [
    "streamline|streamlines|streamlined|streamlining",
    "simplify|simplifies|simplified|simplifying",
  ],
  [
    "supercharge|supercharges|supercharged|supercharging",
    "speed up|speeds up|sped up|speeding up",
  ],
  ["synergy|synergies", "teamwork|teamwork"],
  ["tapestry", "mix"],
  ["testament|testaments", "proof|proof"],
  [
    "underscore|underscores|underscored|underscoring",
    "show|shows|showed|showing",
  ],
  ["unlock|unlocks|unlocked|unlocking", "open|opens|opened|opening"],
  ["utilize|utilizes|utilized|utilizing", "use|uses|used|using"],
  ["vibrant", "active"],
  ["world-class", "strong"],
];

export const INFLATED_VOCABULARY = Object.freeze(
  Object.fromEntries(
    VOCAB_FAMILIES.flatMap(([bad, good]) => {
      const badList = bad.split("|");
      const goodList = good.split("|");
      return badList.map((word, idx) => [word, goodList[idx]]);
    }),
  ),
);

const AI_CADENCE_PATTERNS = [
  [
    /\b(?:not\s+just\b[^.!?\n]{1,60}\b(?:it(?:'s|’s|\s+is)|but)|not\s+only\b[^.!?\n]{1,60}\b(?:it(?:'s|’s|\s+is)|but\s+also))\b/gi,
    'Avoid "not just/only X, but Y" hype; state the fact directly.',
  ],
  [
    /\bmore\s+than\s+just\b/gi,
    'Avoid "more than just" filler; state what it does directly.',
  ],
  [
    /\bin\s+today(?:'s|’s)\s+fast-paced\b/gi,
    "Cut filler opener; start with the concrete need.",
  ],
  [
    /\btake\s+your\b[^.!?\n]{1,40}\bto\s+the\s+next\s+level\b/gi,
    "Cut hype phrasing; name the exact outcome.",
  ],
  [
    /\bsay\s+goodbye\s+to\b/gi,
    'Cut "say goodbye to" sales phrasing; state what changes.',
  ],
  [
    /\b(?:oops|whoops|whoopsie)\s*!/gi,
    "Avoid cute error fillers; state what failed and how to fix it.",
  ],
  [
    /\bit(?:'s|’s|\s+is)\s+(?:worth|important)\s+(?:to\s+note|noting)\b/gi,
    "Cut throat-clearing; state the point directly.",
  ],
  [
    /\bit\s+should\s+be\s+noted\b/gi,
    "Cut passive throat-clearing; state the point directly.",
  ],
  [
    /\bin\s+this\s+(?:section|guide|document|article),?\s+we\s+(?:will|explore|cover|discuss)\b/gi,
    "Cut meta intro; go straight to the content.",
  ],
  [
    /\blet(?:'s|’s)\s+(?:dive|delve|explore)\b/gi,
    "Cut filler opener; start with the concrete step or fact.",
  ],
  [
    /\b(?:in\s+conclusion|to\s+summarize)\b/gi,
    "Cut wrap-up filler; end with the final fact or next step.",
  ],
  [
    /\b(?:serves|acts|stands)\s+as\s+a\b/gi,
    'Replace "serves/acts/stands as a" with "is a" or a direct verb.',
  ],
  [
    /\bboasts?\b/gi,
    'Replace hype verb "boast(s)" with "has" or state the fact directly.',
  ],
  [
    /\bcomprehensive\s+(?:guide|overview|solution|suite)\b/gi,
    'Cut vague "comprehensive" hype; name what it covers.',
  ],
  [
    /\bplays?\s+a\s+(?:crucial|pivotal|vital|key)\s+role\b/gi,
    "Cut vague importance filler; state what it does.",
  ],
  [
    /\ballows?\s+you\s+to\s+easily\b/gi,
    'Cut filler "allows you to easily"; use a direct verb.',
  ],
  [
    /\bdesigned\s+to\s+help\s+you\b/gi,
    'Cut filler "designed to help you"; state what it does.',
  ],
  [
    /\bensures?\s+that\s+your\b/gi,
    'Cut filler "ensures that your"; state the direct outcome.',
  ],
];

const CHATBOT_FILLER_PATTERNS = [
  [
    /\b(?:i\s+hope\s+this\s+helps|hope\s+this\s+helps)\b/gi,
    "Cut chatbot sign-off; end on the final fact or command.",
  ],
  [
    /\b(?:let\s+me\s+know\s+if\s+you|feel\s+free\s+to|don(?:'|’)?t\s+hesitate\s+to|happy\s+to\s+help)\b/gi,
    "Cut chatbot phrasing; state concrete next steps or stop.",
  ],
  [
    /^[ \t]*(?:great\s+question|certainly|absolutely|of\s+course|sure\s+thing)[!.,]?(?=\s|$)/gim,
    "Cut sycophantic opener; answer directly.",
  ],
];

const COMMENT_NARRATION_PATTERNS = [
  [
    /^[ \t]*here\s+we\s+[a-z]+\b/gim,
    'Cut conversational comment narration ("Here we ..."); explain why instead.',
  ],
  [
    /^[ \t]*this\s+(?:function|method|class|helper)\s+(?:is\s+responsible\s+for|handles|performs|returns|takes)\b/gim,
    "Cut redundant comment boilerplate; note invariants or edge cases instead.",
  ],
];

const DECORATIVE_EMOJI_REGEX =
  /(?![©®™℠✓✔✗✘×])(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F?))*/gu;

const CURLY_QUOTE_REGEX = /[“”‘’]/g;

const TRAILING_ING_PATTERNS = [
  [
    /,\s+(?:highlighting|ensuring|demonstrating|enabling|reflecting|signaling)\b/gi,
    "Cut trailing -ing filler clause; state the concrete fact directly.",
  ],
];

const WORDY_FILLER_WARNINGS = [
  [/\bin\s+order\s+to\b/gi, 'Replace wordy "in order to" with "to".', "to"],
];

const DASH_PATTERNS = [
  [/\u2014/g, "Avoid em-dashes (—). Use a period, comma, colon, or parens."],
  [
    / \u2013 /g,
    "Avoid spaced en-dashes ( – ) as breaks. Use a period, comma, or colon.",
  ],
  [
    / -- /g,
    "Avoid double-hyphen dashes ( -- ) as breaks. Use a period, comma, or colon.",
  ],
];

const C_STYLE_EXTS = new Set(
  ".ts .tsx .mts .cts .js .jsx .mjs .cjs .go .rs .css .scss .java .c .cpp .cc .h .hpp .swift .kt".split(
    " ",
  ),
);
const HASH_EXTS = new Set(".py .sh .bash .zsh .rb .yml .yaml .toml".split(" "));
const REGEX_KEYWORDS = new Set(
  "return case throw typeof void delete in of new yield await else".split(" "),
);
const REGEX_CHARS = new Set("([{,;:=!?&|^~+-*%<>");

const DIRECTIVE_LINE_REGEX =
  /^[ \t]*(?:@(?:ts-expect-error|ts-ignore|ts-nocheck|ts-check)\b|eslint-(?:disable|enable)(?:-next-line|-line)?\b|eslint-env\b|prettier-ignore\b|biome-ignore\b|oxlint-disable\b|(?:istanbul|c8|v8)\s+ignore\b|noqa\b|type:\s*ignore\b|pylint:|mypy:|pyright:|fmt:\s*(?:off|on)\b|pragma:\s*no\s*cover\b|nolint\b|go:[a-z]+|clippy::|SPDX-License-Identifier:|Copyright\b).*$/gim;
const JSDOC_LINK_REGEX =
  /\{@(?:link|linkcode|linkplain|tutorial)\s+[^}\n]+\}/gi;
const JSDOC_TAG_REGEX =
  /@(?:param|returns?|throws|template|type|typedef|property|prop|see|deprecated|example|override|readonly|private|protected|public|internal|default|since|author)\b(?:[ \t]+\{[^}\n]+\})?/gi;

const DEFAULT_MAX_WORDS = 25;

const HELP_TEXT = [
  "lint-copy.mjs - Zero-dependency plain-English linter (shut-up-shakespeare)",
  "",
  "Usage:",
  '  node lint-copy.mjs --text "Save changes"',
  "  node lint-copy.mjs --file <path> [--content-md CONTENT.md] [--max-words 25] [--strict] [--json]",
  "",
  "Options:",
  "  --text <string>      Lint an inline string",
  "  --file <path>        Lint text, Markdown, or source code comments",
  "  --content-md <path>  Load Allowed Domain Terms and Project-Specific Bans",
  "  --max-words <n>      Override sentence word warning limit (default: 25)",
  "  --strict             Treat warnings (long sentences) as errors",
  "  --json               Print JSON output",
  "  -h, --help           Show this help",
].join("\n");

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const maskSpan = (raw) => raw.replace(/[^\n]/g, " ");
const isIdentChar = (ch) => /[a-zA-Z0-9_$]/.test(ch);

export function detectCodeCommentStyle(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (C_STYLE_EXTS.has(ext)) return "c-style";
  if (HASH_EXTS.has(ext)) return "hash";
  return null;
}

function maskRange(text, start, end, out) {
  for (let i = start; i < end; i += 1) {
    out.push(text[i] === "\n" ? "\n" : " ");
  }
}

function skipQuoted(text, start, quote, out) {
  let i = start + 1;
  while (i < text.length) {
    if (text[i] === "\\" && i + 1 < text.length) {
      i += 2;
      continue;
    }
    const ch = text[i];
    i += 1;
    if (ch === quote || ch === "\n") break;
  }
  maskRange(text, start, i, out);
  return i;
}

function skipTripleQuoted(text, start, quote, out) {
  const delim = quote.repeat(3);
  let i = start + 3;
  while (i < text.length) {
    if (text[i] === "\\" && i + 1 < text.length) {
      i += 2;
      continue;
    }
    if (text.startsWith(delim, i)) {
      i += 3;
      break;
    }
    i += 1;
  }
  maskRange(text, start, i, out);
  return i;
}

function skipRegexLiteral(text, start, out) {
  let i = start + 1;
  let inClass = false;
  while (i < text.length && text[i] !== "\n") {
    if (text[i] === "\\" && i + 1 < text.length && text[i + 1] !== "\n") {
      i += 2;
      continue;
    }
    if (text[i] === "[") inClass = true;
    else if (text[i] === "]") inClass = false;
    else if (text[i] === "/" && !inClass) {
      maskRange(text, start, i + 1, out);
      return i + 1;
    }
    i += 1;
  }
  return -1;
}

function extractCStyleComments(text) {
  const out = [];
  const templateDepths = [];
  let i = 0;
  let regexAllowed = true;
  let inTemplate = false;

  while (i < text.length) {
    const ch = text[i];

    if (inTemplate) {
      if (ch === "\\" && i + 1 < text.length) {
        maskRange(text, i, i + 2, out);
        i += 2;
      } else if (ch === "`") {
        out.push(" ");
        i += 1;
        inTemplate = false;
        regexAllowed = false;
      } else if (ch === "$" && text[i + 1] === "{") {
        out.push(" ", " ");
        i += 2;
        templateDepths.push(0);
        inTemplate = false;
        regexAllowed = true;
      } else {
        out.push(ch === "\n" ? "\n" : " ");
        i += 1;
      }
      continue;
    }

    if (ch === "/" && text[i + 1] === "/") {
      const prefixLen = text[i + 2] === "/" ? 3 : 2;
      maskRange(text, i, i + prefixLen, out);
      i += prefixLen;
      while (i < text.length && text[i] !== "\n") {
        out.push(text[i]);
        i += 1;
      }
      continue;
    }

    if (ch === "/" && text[i + 1] === "*") {
      const prefixLen = text[i + 2] === "*" && text[i + 3] !== "/" ? 3 : 2;
      maskRange(text, i, i + prefixLen, out);
      i += prefixLen;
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
        } else if (atLineStart && (text[i] === " " || text[i] === "\t")) {
          out.push(" ");
          i += 1;
        } else if (atLineStart && text[i] === "*") {
          out.push(" ");
          i += 1;
          atLineStart = false;
        } else {
          atLineStart = false;
          out.push(text[i]);
          i += 1;
        }
      }
      continue;
    }

    if (ch === "'" || ch === '"') {
      i = skipQuoted(text, i, ch, out);
      regexAllowed = false;
      continue;
    }

    if (ch === "`") {
      out.push(" ");
      i += 1;
      inTemplate = true;
      continue;
    }

    // Skip single-line regex literals so embedded slashes never read as comments.
    if (ch === "/" && regexAllowed) {
      const nextIndex = skipRegexLiteral(text, i, out);
      if (nextIndex !== -1) {
        i = nextIndex;
        regexAllowed = false;
        continue;
      }
    }

    if (ch === "{" && templateDepths.length > 0) {
      templateDepths[templateDepths.length - 1] += 1;
      out.push(" ");
      i += 1;
      regexAllowed = true;
      continue;
    }

    if (ch === "}" && templateDepths.length > 0) {
      const depth = templateDepths[templateDepths.length - 1];
      out.push(" ");
      i += 1;
      if (depth === 0) {
        templateDepths.pop();
        inTemplate = true;
      } else {
        templateDepths[templateDepths.length - 1] = depth - 1;
        regexAllowed = true;
      }
      continue;
    }

    if (isIdentChar(ch)) {
      const start = i;
      while (i < text.length && isIdentChar(text[i])) i += 1;
      maskRange(text, start, i, out);
      regexAllowed = REGEX_KEYWORDS.has(text.slice(start, i));
      continue;
    }

    if (!/\s/.test(ch)) regexAllowed = REGEX_CHARS.has(ch);
    out.push(ch === "\n" ? "\n" : " ");
    i += 1;
  }

  return out.join("");
}

function extractHashComments(text) {
  const out = [];
  let i = 0;

  if (text.startsWith("#!")) {
    const nl = text.indexOf("\n");
    const end = nl === -1 ? text.length : nl;
    maskRange(text, 0, end, out);
    i = end;
  }

  while (i < text.length) {
    const ch = text[i];
    if ((ch === '"' || ch === "'") && text.startsWith(ch.repeat(3), i)) {
      i = skipTripleQuoted(text, i, ch, out);
    } else if (ch === "'" || ch === '"') {
      i = skipQuoted(text, i, ch, out);
    } else if (
      (ch === "h" || ch === "H") &&
      /^https?:\/\//i.test(text.slice(i, i + 8))
    ) {
      const start = i;
      while (i < text.length && !/[\s"'`<>()]/.test(text[i])) i += 1;
      maskRange(text, start, i, out);
    } else if (ch === "#") {
      out.push(" ");
      i += 1;
      while (i < text.length && text[i] !== "\n") {
        out.push(text[i]);
        i += 1;
      }
    } else {
      out.push(ch === "\n" ? "\n" : " ");
      i += 1;
    }
  }

  return out.join("");
}

function maskCommentNoise(commentText) {
  return commentText
    .replace(DIRECTIVE_LINE_REGEX, maskSpan)
    .replace(JSDOC_LINK_REGEX, maskSpan)
    .replace(JSDOC_TAG_REGEX, maskSpan)
    .replace(/`[^`\n]+`/g, maskSpan)
    .replace(/https?:\/\/[^\s)>"']+/gi, maskSpan);
}

// Mask non-comment code with equal-length spaces so line/column offsets stay exact.
export function extractCodeComments(input, style) {
  const normalized = input.replace(/\r\n/g, "\n");
  if (style === "c-style")
    return maskCommentNoise(extractCStyleComments(normalized));
  if (style === "hash")
    return maskCommentNoise(extractHashComments(normalized));
  return normalized;
}

export function stripIgnoredSpans(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  const codeCommentStyle = options.codeCommentStyle ?? null;
  let output = input.replace(/\r\n/g, "\n");

  if (codeCommentStyle !== null) {
    return extractCodeComments(output, codeCommentStyle);
  }
  if (isMarkdown) {
    output = output
      .replace(/^---\n[\s\S]*?\n---(?=\n|$)/, maskSpan)
      .replace(/^([ \t]*)([`~]{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm, maskSpan)
      .replace(/`[^`\n]+`/g, maskSpan)
      .replace(
        /(\[[^\]]*\]\()([^)\n]+)(\))/g,
        (_full, pre, target, post) => `${pre}${maskSpan(target)}${post}`,
      );
  }
  return output.replace(/https?:\/\/[^\s)>"']+/gi, maskSpan);
}

function extractSectionTerms(markdown, headingTitle) {
  const normalized = markdown.replace(/\r\n/g, "\n");
  const match = new RegExp(
    `^###\\s+${escapeRegExp(headingTitle)}\\s*$`,
    "im",
  ).exec(normalized);
  if (!match) return [];

  const tail = normalized.slice(match.index + match[0].length);
  const nextHeading = /^#{1,3}\s+/m.exec(tail);
  const body = nextHeading ? tail.slice(0, nextHeading.index) : tail;

  const terms = new Set();
  for (const line of body.split("\n")) {
    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    if (!bullet) continue;
    const raw = bullet[1].trim();
    if (raw.startsWith("<") && raw.endsWith(">")) continue;

    const ticks = [...raw.matchAll(/`([^`]+)`/g)];
    if (ticks.length > 0) {
      for (const tick of ticks) {
        const term = tick[1].trim().toLowerCase();
        if (term && !(term.startsWith("<") && term.endsWith(">"))) {
          terms.add(term);
        }
      }
    } else if (raw) {
      terms.add(raw.toLowerCase());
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
  const lines = text.slice(0, index).split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

function buildWordRegex(terms) {
  if (terms.length === 0) return null;
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  return new RegExp(
    `(?<![\\p{L}\\p{N}_-])(?:${sorted.map(escapeRegExp).join("|")})(?![\\p{L}\\p{N}_-])`,
    "giu",
  );
}

function collectMatches(text, regex, onMatch) {
  if (!regex) return;
  regex.lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    onMatch(match, indexToLineColumn(text, match.index));
  }
}

export function lintCopy(input, options = {}) {
  const isMarkdown = options.isMarkdown ?? false;
  const codeCommentStyle = options.codeCommentStyle ?? null;
  const strict = options.strict ?? false;
  const maxWords = options.maxSentenceWords ?? DEFAULT_MAX_WORDS;
  const allowedSet = new Set(
    (options.allowedTerms ?? []).map((term) => term.trim().toLowerCase()),
  );
  const projectBans = (options.projectBans ?? [])
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length > 0 && !allowedSet.has(term));

  const cleaned = stripIgnoredSpans(input, { isMarkdown, codeCommentStyle });
  const findings = [];
  const push = (finding) => {
    const ruleId = RULE_IDS[finding.rule] ?? "R00";
    const severity =
      strict && finding.severity === "warning" ? "error" : finding.severity;
    findings.push({ ruleId, ...finding, severity });
  };

  for (const [pattern, message] of DASH_PATTERNS) {
    collectMatches(cleaned, pattern, (match, pos) =>
      push({
        rule: "no-em-dash",
        severity: "error",
        ...pos,
        match: match[0],
        message,
      }),
    );
  }

  const inflatedWords = Object.keys(INFLATED_VOCABULARY).filter(
    (word) => !allowedSet.has(word),
  );
  collectMatches(cleaned, buildWordRegex(inflatedWords), (match, pos) => {
    const suggestion = INFLATED_VOCABULARY[match[0].toLowerCase()];
    push({
      rule: "no-inflated-vocabulary",
      severity: "error",
      ...pos,
      match: match[0],
      message: `Replace inflated word "${match[0]}" with a plainer word.`,
      ...(suggestion ? { suggestion } : {}),
    });
  });

  collectMatches(cleaned, buildWordRegex(projectBans), (match, pos) =>
    push({
      rule: "project-ban-list",
      severity: "error",
      ...pos,
      match: match[0],
      message: `Term "${match[0]}" is banned by project CONTENT.md.`,
    }),
  );

  for (const [pattern, message] of AI_CADENCE_PATTERNS) {
    collectMatches(cleaned, pattern, (match, pos) =>
      push({
        rule: "no-ai-cadence",
        severity: "error",
        ...pos,
        match: match[0],
        message,
      }),
    );
  }

  collectMatches(cleaned, /!{2,}/g, (match, pos) =>
    push({
      rule: "no-hype-exclamation",
      severity: "error",
      ...pos,
      match: match[0],
      message: "Avoid repeated exclamation marks.",
    }),
  );

  collectMatches(cleaned, DECORATIVE_EMOJI_REGEX, (match, pos) =>
    push({
      rule: "no-decorative-emoji",
      severity: "error",
      ...pos,
      match: match[0],
      message: "Remove decorative emoji; state the fact in plain text.",
    }),
  );

  for (const [pattern, message] of CHATBOT_FILLER_PATTERNS) {
    collectMatches(cleaned, pattern, (match, pos) =>
      push({
        rule: "no-chatbot-filler",
        severity: "error",
        ...pos,
        match: match[0].trim(),
        message,
      }),
    );
  }

  if (codeCommentStyle !== null) {
    for (const [pattern, message] of COMMENT_NARRATION_PATTERNS) {
      collectMatches(cleaned, pattern, (match, pos) =>
        push({
          rule: "no-comment-narration",
          severity: "error",
          ...pos,
          match: match[0].trim(),
          message,
        }),
      );
    }
  }

  collectMatches(cleaned, CURLY_QUOTE_REGEX, (match, pos) => {
    const suggestion = match[0] === "“" || match[0] === "”" ? '"' : "'";
    push({
      rule: "no-curly-quotes",
      severity: "warning",
      ...pos,
      match: match[0],
      message: "Use straight quotes (\" or ') instead of curly quotes.",
      suggestion,
    });
  });

  for (const [pattern, message, suggestion] of WORDY_FILLER_WARNINGS) {
    collectMatches(cleaned, pattern, (match, pos) =>
      push({
        rule: "no-wordy-filler",
        severity: "warning",
        ...pos,
        match: match[0],
        message,
        ...(suggestion ? { suggestion } : {}),
      }),
    );
  }

  for (const [pattern, message] of TRAILING_ING_PATTERNS) {
    collectMatches(cleaned, pattern, (match, pos) =>
      push({
        rule: "no-trailing-ing",
        severity: "warning",
        ...pos,
        match: match[0],
        message,
      }),
    );
  }

  const lines = cleaned.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const lineText = lines[i];
    const trimmed = lineText.trim();
    if (!trimmed || (isMarkdown && /^(?:#{1,6}\s|\|)/.test(trimmed))) continue;
    for (const sentence of trimmed.split(/(?<=[.!?])\s+/)) {
      const part = sentence.trim();
      if (!part) continue;
      const words = part.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
      if (words.length > maxWords) {
        push({
          rule: "long-sentence",
          severity: "warning",
          line: i + 1,
          column: Math.max(1, lineText.indexOf(part) + 1),
          match: part.slice(0, 60),
          message: `Sentence has ${words.length} words (target <= ${maxWords} words).`,
        });
      }
    }
  }

  findings.sort((a, b) => a.line - b.line || a.column - b.column);
  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  return { passed: errorCount === 0, errorCount, warningCount, findings };
}

export function formatLintResult(result, sourceLabel = "input") {
  if (result.findings.length === 0) {
    return `PASS [${sourceLabel}] 0 errors, 0 warnings`;
  }
  const header = result.passed
    ? `PASS [${sourceLabel}] 0 errors, ${result.warningCount} warning(s)`
    : `FAIL [${sourceLabel}] ${result.errorCount} error(s), ${result.warningCount} warning(s)`;
  return [
    header,
    ...result.findings.map((f) => {
      const icon = f.severity === "error" ? "x" : "!";
      const tip = f.suggestion ? ` (try: "${f.suggestion}")` : "";
      return `  ${icon} ${f.line}:${f.column} [${f.ruleId}/${f.rule}] ${f.message}${tip}`;
    }),
  ].join("\n");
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

  const hasText = values.text !== undefined;
  const hasFile = values.file !== undefined;
  if (hasText === hasFile) {
    console.error("Error: Provide exactly one of --text or --file.");
    return 2;
  }

  let maxSentenceWords = DEFAULT_MAX_WORDS;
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
      const raw = await readFile(
        path.resolve(process.cwd(), values["content-md"]),
        "utf8",
      );
      ({ allowedTerms, projectBans } = parseContentMdRules(raw));
    } catch (error) {
      console.error(
        `Error reading --content-md: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 2;
    }
  }

  let inputText;
  let isMarkdown = false;
  let codeCommentStyle = null;
  let sourceLabel = "inline";

  if (hasFile) {
    const resolved = path.resolve(process.cwd(), values.file);
    try {
      inputText = await readFile(resolved, "utf8");
    } catch (error) {
      console.error(
        `Error reading --file: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 2;
    }
    const ext = path.extname(resolved).toLowerCase();
    isMarkdown = ext === ".md" || ext === ".mdx";
    codeCommentStyle = isMarkdown ? null : detectCodeCommentStyle(resolved);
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

  console.log(
    values.json
      ? JSON.stringify(result, null, 2)
      : formatLintResult(result, sourceLabel),
  );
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
