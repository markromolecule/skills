export interface SkillFrontmatter {
  readonly name: string;
  readonly description: string;
  readonly tags?: readonly string[];
  readonly compatibility?: string;
}

export interface OpenAiAgentMetadata {
  readonly interface: {
    readonly name: string;
    readonly description: string;
    readonly default_prompt: string;
  };
}

export type CopyLintSeverity = "error" | "warning";

export interface CopyLintFinding {
  readonly ruleId: string;
  readonly rule: string;
  readonly severity: CopyLintSeverity;
  readonly line: number;
  readonly column: number;
  readonly match: string;
  readonly message: string;
  readonly suggestion?: string;
}

export interface CopyLintResult {
  readonly passed: boolean;
  readonly errorCount: number;
  readonly warningCount: number;
  readonly findings: readonly CopyLintFinding[];
}
