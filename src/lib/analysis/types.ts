/** Whether the pasted code is a piece of a page or a whole document. */
export type AnalysisMode = "fragment" | "page";

export type Impact = "minor" | "moderate" | "serious" | "critical";

export interface AnalysisInput {
  html: string;
  css: string;
  mode: AnalysisMode;
}

/** One element flagged by axe-core, trimmed to what the UI needs. */
export interface ResultNode {
  /** CSS selector path inside the analysed document. */
  target: string[];
  /** Outer HTML of the element, truncated. */
  html: string;
  failureSummary: string;
  impact: Impact | null;
}

/** One axe-core rule result (a violation or an item needing manual review). */
export interface RuleResult {
  id: string;
  impact: Impact | null;
  tags: string[];
  description: string;
  help: string;
  helpUrl: string;
  nodes: ResultNode[];
  /** Total number of affected elements, even if `nodes` was truncated. */
  nodeCount: number;
}

export type ExternalResourceKind =
  | "image"
  | "stylesheet"
  | "font"
  | "media"
  | "frame"
  | "other";

/** A resource the pasted code tried to load from outside. It is never loaded. */
export interface ExternalResource {
  kind: ExternalResourceKind;
  url: string;
}

export type RemovedKind =
  | "script"
  | "event-handler"
  | "javascript-url"
  | "meta-refresh"
  | "meta-http-equiv"
  | "base"
  | "link"
  | "embedded-content";

/** Something the sanitizer took out before rendering, and how many times. */
export interface RemovedItem {
  kind: RemovedKind;
  count: number;
}

export type NotEvaluatedReason =
  /** The rule only makes sense for a whole page, and the input is a fragment. */
  | "page-level-rule"
  /** The markup the rule checks was removed for safety before rendering. */
  | "removed-for-safety";

export interface NotEvaluatedRule {
  ruleId: string;
  reason: NotEvaluatedReason;
}

export interface AnalysisResult {
  mode: AnalysisMode;
  violations: RuleResult[];
  /** axe-core "incomplete": needs a human to decide. */
  needsReview: RuleResult[];
  passedRuleCount: number;
  notEvaluated: NotEvaluatedRule[];
  removed: RemovedItem[];
  externalResources: ExternalResource[];
  engineVersion: string;
  durationMs: number;
}
