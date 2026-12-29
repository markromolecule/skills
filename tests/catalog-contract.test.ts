import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { parse as parseYaml } from "yaml";

import type {
  OpenAiAgentMetadata,
  SkillFrontmatter,
} from "../types/catalog.d.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const SKILLS_DIR = path.join(REPO_ROOT, "skills");
const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SKILL_NAME_CHARS = 64;
const MIN_SKILL_DESCRIPTION_CHARS = 40;
const MAX_SKILL_DESCRIPTION_CHARS = 1024;
const MAX_SKILL_MD_LINES = 80;
const MAX_REFERENCE_MD_LINES = 120;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, message: string): string {
  if (typeof value !== "string") {
    assert.fail(message);
  }
  return value;
}

function assertStringArray(value: unknown, message: string): readonly string[] {
  if (!Array.isArray(value) || value.length === 0) {
    assert.fail(message);
  }
  const items: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.trim().length === 0) {
      assert.fail(message);
    }
    items.push(item);
  }
  return items;
}

function parseFrontmatter(
  markdown: string,
  filePath: string,
): SkillFrontmatter {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  if (!match?.[1]) {
    assert.fail(`Missing YAML frontmatter in ${filePath}`);
  }
  const parsed: unknown = parseYaml(match[1]);
  if (!isRecord(parsed)) {
    assert.fail(`Frontmatter must parse to a YAML object in ${filePath}`);
  }

  const name = assertString(
    parsed.name,
    `Frontmatter "name" must be a string in ${filePath}`,
  );
  const description = assertString(
    parsed.description,
    `Frontmatter "description" must be a string in ${filePath}`,
  );
  assert.ok(
    description.trim().length > 10,
    `Frontmatter "description" must be descriptive (>10 chars) in ${filePath}`,
  );

  const tags =
    parsed.tags !== undefined
      ? assertStringArray(
          parsed.tags,
          `Frontmatter "tags" must be a non-empty string array in ${filePath}`,
        )
      : undefined;
  const compatibility =
    parsed.compatibility !== undefined
      ? assertString(
          parsed.compatibility,
          `Frontmatter "compatibility" must be a string in ${filePath}`,
        )
      : undefined;

  return {
    name,
    description,
    ...(tags !== undefined ? { tags } : {}),
    ...(compatibility !== undefined ? { compatibility } : {}),
  };
}

function parseOpenAiMetadata(
  rawYaml: string,
  filePath: string,
): OpenAiAgentMetadata {
  const parsed: unknown = parseYaml(rawYaml);
  if (!isRecord(parsed)) {
    assert.fail(`openai.yaml must be an object in ${filePath}`);
  }
  const iface = parsed.interface;
  if (!isRecord(iface)) {
    assert.fail(
      `openai.yaml must contain an "interface" object in ${filePath}`,
    );
  }

  const name = assertString(
    iface.name,
    `openai.yaml interface.name must be a string in ${filePath}`,
  );
  const description = assertString(
    iface.description,
    `openai.yaml interface.description must be a string in ${filePath}`,
  );
  const defaultPrompt = assertString(
    iface.default_prompt,
    `openai.yaml interface.default_prompt must be a string in ${filePath}`,
  );

  assert.ok(name.trim().length > 0, `openai.yaml interface.name is empty`);
  assert.ok(
    description.trim().length > 0,
    `openai.yaml interface.description is empty`,
  );
  assert.ok(
    defaultPrompt.trim().length > 0,
    `openai.yaml interface.default_prompt is empty`,
  );

  return {
    interface: {
      name,
      description,
      default_prompt: defaultPrompt,
    },
  };
}

function extractRelativeMarkdownLinks(markdown: string): string[] {
  const stripped = markdown
    .replace(/^([`~]{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "")
    .replace(/`[^`\n]+`/g, "");
  const links: string[] = [];
  const regex = /\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(stripped)) !== null) {
    const rawTarget = match[1]?.trim() ?? "";
    if (
      rawTarget.length === 0 ||
      rawTarget.startsWith("#") ||
      /^[a-z]+:/i.test(rawTarget)
    ) {
      continue;
    }
    const withoutAnchor = rawTarget.split("#")[0]?.trim() ?? "";
    if (withoutAnchor.length > 0) {
      links.push(withoutAnchor);
    }
  }
  return links;
}

async function listMarkdownFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listMarkdownFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }
  return files;
}

async function pathExists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function listSkillFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listSkillFiles(fullPath)));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".md") || entry.name.endsWith(".mjs"))
    ) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

interface CategorizedSkillEntry {
  readonly category: string;
  readonly name: string;
  readonly dir: string;
  readonly skillMdPath: string;
}

async function listCategorizedSkills(
  skillsRoot: string,
): Promise<readonly CategorizedSkillEntry[]> {
  const topEntries = await readdir(skillsRoot, { withFileTypes: true });
  const categoryDirs = topEntries.filter((entry) => entry.isDirectory());
  assert.ok(
    categoryDirs.length > 0,
    "skills/ must contain at least one category directory",
  );

  const results: CategorizedSkillEntry[] = [];
  for (const categoryDir of categoryDirs) {
    assert.match(
      categoryDir.name,
      KEBAB_CASE_REGEX,
      `Category folder "${categoryDir.name}" must be kebab-case`,
    );

    const categoryPath = path.join(skillsRoot, categoryDir.name);
    assert.equal(
      await pathExists(path.join(categoryPath, "SKILL.md")),
      false,
      `Expected 2-level layout skills/<category>/<name>/SKILL.md (found flat SKILL.md in skills/${categoryDir.name}/)`,
    );

    const childEntries = await readdir(categoryPath, { withFileTypes: true });
    const skillDirs = childEntries.filter((entry) => entry.isDirectory());
    assert.ok(
      skillDirs.length > 0,
      `Category folder "skills/${categoryDir.name}/" must contain at least one skill (no empty placeholder dirs)`,
    );

    for (const skillDir of skillDirs) {
      assert.match(
        skillDir.name,
        KEBAB_CASE_REGEX,
        `Skill folder "${skillDir.name}" in "${categoryDir.name}" must be kebab-case`,
      );
      const dir = path.join(categoryPath, skillDir.name);
      results.push({
        category: categoryDir.name,
        name: skillDir.name,
        dir,
        skillMdPath: path.join(dir, "SKILL.md"),
      });
    }
  }

  return results.sort(
    (a, b) =>
      a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
  );
}

describe("public skill catalog contract", () => {
  it("enforces strict 2-level skills/<category>/<name>/SKILL.md layout with unique names and valid frontmatter", async () => {
    const skills = await listCategorizedSkills(SKILLS_DIR);
    assert.ok(skills.length > 0, "skills/ must contain at least one skill");

    const seenNames = new Map<string, string>();
    for (const skill of skills) {
      const priorCategory = seenNames.get(skill.name);
      assert.equal(
        priorCategory,
        undefined,
        `Duplicate skill name "${skill.name}" in "${skill.category}" and "${priorCategory}"`,
      );
      seenNames.set(skill.name, skill.category);

      assert.equal(
        await pathExists(skill.skillMdPath),
        true,
        `Expected ${path.relative(REPO_ROOT, skill.skillMdPath)} to exist`,
      );

      const skillRaw = await readFile(skill.skillMdPath, "utf8");
      const frontmatter = parseFrontmatter(skillRaw, skill.skillMdPath);
      assert.equal(
        frontmatter.name,
        skill.name,
        `SKILL.md name "${frontmatter.name}" must match folder "${skill.name}"`,
      );
      assert.ok(
        frontmatter.name.length <= MAX_SKILL_NAME_CHARS,
        `SKILL.md name "${frontmatter.name}" must be <= ${MAX_SKILL_NAME_CHARS} chars`,
      );
      const descLen = frontmatter.description.trim().length;
      assert.ok(
        descLen >= MIN_SKILL_DESCRIPTION_CHARS &&
          descLen <= MAX_SKILL_DESCRIPTION_CHARS,
        `SKILL.md description in ${skill.category}/${skill.name} must be ${MIN_SKILL_DESCRIPTION_CHARS}-${MAX_SKILL_DESCRIPTION_CHARS} chars (got ${descLen})`,
      );
      assert.ok(
        frontmatter.tags && frontmatter.tags.length > 0,
        `SKILL.md in ${skill.category}/${skill.name} must define tags`,
      );

      const skillLineCount = skillRaw.trimEnd().split(/\r?\n/).length;
      assert.ok(
        skillLineCount <= MAX_SKILL_MD_LINES,
        `${path.relative(REPO_ROOT, skill.skillMdPath)} has ${skillLineCount} lines (budget <= ${MAX_SKILL_MD_LINES})`,
      );

      const refsDir = path.join(skill.dir, "references");
      if (await pathExists(refsDir)) {
        const refFiles = await listMarkdownFiles(refsDir);
        for (const refFile of refFiles) {
          const refRaw = await readFile(refFile, "utf8");
          const refLineCount = refRaw.trimEnd().split(/\r?\n/).length;
          assert.ok(
            refLineCount <= MAX_REFERENCE_MD_LINES,
            `${path.relative(REPO_ROOT, refFile)} has ${refLineCount} lines (budget <= ${MAX_REFERENCE_MD_LINES})`,
          );
        }
      }

      const openAiPath = path.join(skill.dir, "agents", "openai.yaml");
      if (await pathExists(openAiPath)) {
        const meta = parseOpenAiMetadata(
          await readFile(openAiPath, "utf8"),
          openAiPath,
        );
        assert.equal(
          meta.interface.name,
          skill.name,
          `agents/openai.yaml name must match folder "${skill.name}"`,
        );
      }
    }
  });

  it("keeps README.md catalog synced with every skill under skills/<category>/<name>/", async () => {
    const readme = await readFile(path.join(REPO_ROOT, "README.md"), "utf8");
    const skills = await listCategorizedSkills(SKILLS_DIR);

    assert.match(
      readme,
      /npx skills@latest add markromolecule\/skills/,
      "README.md must document the root npx skills@latest add install command",
    );

    for (const skill of skills) {
      assert.ok(
        readme.includes(`./skills/${skill.category}/${skill.name}/SKILL.md`),
        `README.md must link to ./skills/${skill.category}/${skill.name}/SKILL.md`,
      );
      assert.ok(
        readme.includes(
          `npx skills@latest add markromolecule/skills --skill ${skill.name}`,
        ),
        `README.md must include single-skill install command for ${skill.name}`,
      );
    }
  });

  it("has zero broken relative markdown links across README.md and skills/", async () => {
    const markdownFiles = [
      path.join(REPO_ROOT, "README.md"),
      ...(await listMarkdownFiles(SKILLS_DIR)),
    ];

    for (const mdFile of markdownFiles) {
      const content = await readFile(mdFile, "utf8");
      const links = extractRelativeMarkdownLinks(content);
      for (const link of links) {
        const resolved = path.resolve(path.dirname(mdFile), link);
        assert.equal(
          await pathExists(resolved),
          true,
          `Broken relative link "${link}" in ${path.relative(REPO_ROOT, mdFile)}`,
        );
      }
    }
  });

  it("maintains CHANGELOG.md [Unreleased] and keeps ignore/harness files untracked publicly", async () => {
    const changelog = await readFile(
      path.join(REPO_ROOT, "CHANGELOG.md"),
      "utf8",
    );
    assert.match(
      changelog,
      /^## \[Unreleased\]/m,
      "CHANGELOG.md must include an [Unreleased] heading",
    );

    const trackedFiles = execFileSync("git", ["ls-files"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    })
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const forbiddenTracked = [
      ".gitignore",
      ".prettierignore",
      "AGENTS.md",
      "CLAUDE.md",
    ];
    for (const file of forbiddenTracked) {
      assert.equal(
        trackedFiles.includes(file),
        false,
        `Public repository must not track "${file}"`,
      );
    }

    for (const tracked of trackedFiles) {
      assert.equal(
        tracked.startsWith(".agents/") ||
          tracked.startsWith(".claude/") ||
          tracked.startsWith("evals/results/"),
        false,
        `Public repository must not track private/generated path "${tracked}"`,
      );
    }
  });

  it("passes shut-up-shakespeare's copy linter strictly on README.md and every catalog skill file", async () => {
    const skills = await listCategorizedSkills(SKILLS_DIR);
    let linterPath: string | null = null;
    const skillFiles: string[] = [];

    for (const skill of skills) {
      const candidateLinter = path.join(skill.dir, "scripts", "lint-copy.mjs");
      if (await pathExists(candidateLinter)) {
        linterPath = candidateLinter;
      }
      skillFiles.push(...(await listSkillFiles(skill.dir)));
    }

    if (linterPath === null) {
      assert.fail("Expected a catalog skill bundling scripts/lint-copy.mjs");
    }
    const resolvedLinterPath: string = linterPath;

    const targets = [path.join(REPO_ROOT, "README.md"), ...skillFiles];
    assert.ok(
      targets.length >= 5,
      "Expected README.md plus all catalog skill files",
    );

    for (const target of targets) {
      const rel = path.relative(REPO_ROOT, target);
      const output: string = execFileSync(
        process.execPath,
        [resolvedLinterPath, "--file", rel, "--strict", "--json"],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      const parsed: unknown = JSON.parse(output);
      assert.ok(isRecord(parsed));
      assert.equal(
        parsed.passed,
        true,
        `${rel} must pass shut-up-shakespeare --strict linter`,
      );
      assert.equal(parsed.errorCount, 0, `${rel} had errors: ${output}`);
      assert.equal(parsed.warningCount, 0, `${rel} had warnings: ${output}`);
    }
  });
});
