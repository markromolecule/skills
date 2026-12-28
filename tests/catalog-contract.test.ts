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

describe("public skill catalog contract", () => {
  it("enforces flat skills/<name>/SKILL.md layout with valid frontmatter and openai.yaml", async () => {
    const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
    const skillDirs = entries.filter((entry) => entry.isDirectory());
    assert.ok(
      skillDirs.length > 0,
      "skills/ must contain at least one skill directory",
    );

    for (const dir of skillDirs) {
      assert.match(
        dir.name,
        KEBAB_CASE_REGEX,
        `Skill folder "${dir.name}" must be kebab-case`,
      );

      const skillPath = path.join(SKILLS_DIR, dir.name, "SKILL.md");
      assert.equal(
        await pathExists(skillPath),
        true,
        `Expected flat layout: ${path.relative(REPO_ROOT, skillPath)} must exist (no nested category folders)`,
      );

      const skillRaw = await readFile(skillPath, "utf8");
      const frontmatter = parseFrontmatter(skillRaw, skillPath);
      assert.equal(
        frontmatter.name,
        dir.name,
        `SKILL.md name "${frontmatter.name}" must match folder "${dir.name}"`,
      );
      assert.ok(
        frontmatter.tags && frontmatter.tags.length > 0,
        `SKILL.md in ${dir.name} must define tags for catalog categorization`,
      );

      const openAiPath = path.join(
        SKILLS_DIR,
        dir.name,
        "agents",
        "openai.yaml",
      );
      if (await pathExists(openAiPath)) {
        const meta = parseOpenAiMetadata(
          await readFile(openAiPath, "utf8"),
          openAiPath,
        );
        assert.equal(
          meta.interface.name,
          dir.name,
          `agents/openai.yaml name must match folder "${dir.name}"`,
        );
      }
    }
  });

  it("keeps README.md catalog synced with every skill under skills/", async () => {
    const readme = await readFile(path.join(REPO_ROOT, "README.md"), "utf8");
    const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
    const skillNames = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();

    assert.match(
      readme,
      /npx skills@latest add markromolecule\/skills/,
      "README.md must document the root npx skills@latest add install command",
    );

    for (const skillName of skillNames) {
      assert.ok(
        readme.includes(`./skills/${skillName}/SKILL.md`),
        `README.md must link to ./skills/${skillName}/SKILL.md`,
      );
      assert.ok(
        readme.includes(
          `npx skills@latest add markromolecule/skills --skill ${skillName}`,
        ),
        `README.md must include single-skill install command for ${skillName}`,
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

  it("passes shut-up-shakespeare's own copy linter strictly on README.md and every file in skills/shut-up-shakespeare/", async () => {
    const skillDir = path.join(SKILLS_DIR, "shut-up-shakespeare");
    const linterPath = path.join(skillDir, "scripts", "lint-copy.mjs");
    const targets = [
      path.join(REPO_ROOT, "README.md"),
      ...(await listSkillFiles(skillDir)),
    ];
    assert.ok(
      targets.length >= 5,
      "Expected README.md plus all shut-up-shakespeare files",
    );

    for (const target of targets) {
      const rel = path.relative(REPO_ROOT, target);
      const output = execFileSync(
        process.execPath,
        [linterPath, "--file", rel, "--strict", "--json"],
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
