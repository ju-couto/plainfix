import type { Impact, ResultNode, RuleResult } from "./types";

/**
 * Messages from the sandbox are validated before use. Our own runner sends
 * them, but the iframe holds untrusted content, so the parent never trusts
 * the shape of what arrives.
 */

export interface SandboxResultMessage {
  type: "result";
  violations: RuleResult[];
  incomplete: RuleResult[];
  passCount: number;
  engineVersion: string;
  blocked: { directive: string; url: string }[];
}

export interface SandboxErrorMessage {
  type: "error";
  message: string;
}

export type SandboxMessage = SandboxResultMessage | SandboxErrorMessage;

const IMPACTS: readonly Impact[] = ["minor", "moderate", "serious", "critical"];

const isString = (v: unknown): v is string => typeof v === "string";
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(isString);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function parseImpact(v: unknown): Impact | null {
  return IMPACTS.includes(v as Impact) ? (v as Impact) : null;
}

function parseNode(v: unknown): ResultNode | null {
  if (!isRecord(v) || !isStringArray(v.target) || !isString(v.html) || !isString(v.failureSummary)) {
    return null;
  }
  return { target: v.target, html: v.html, failureSummary: v.failureSummary, impact: parseImpact(v.impact) };
}

function parseRule(v: unknown): RuleResult | null {
  if (!isRecord(v)) return null;
  const { id, tags, description, help, helpUrl, nodes, nodeCount } = v;
  if (!isString(id) || !isStringArray(tags) || !isString(description) || !isString(help)) return null;
  if (!isString(helpUrl) || !Array.isArray(nodes) || typeof nodeCount !== "number") return null;
  const parsedNodes = nodes.map(parseNode);
  if (parsedNodes.some((n) => n === null)) return null;
  return {
    id,
    impact: parseImpact(v.impact),
    tags,
    description,
    help,
    // Only link to axe-core's own documentation.
    helpUrl: helpUrl.startsWith("https://dequeuniversity.com/") ? helpUrl : "",
    nodes: parsedNodes as ResultNode[],
    nodeCount,
  };
}

function parseRules(v: unknown): RuleResult[] | null {
  if (!Array.isArray(v)) return null;
  const rules = v.map(parseRule);
  return rules.some((r) => r === null) ? null : (rules as RuleResult[]);
}

export function parseSandboxMessage(data: unknown, runId: string): SandboxMessage | null {
  if (!isRecord(data) || data.source !== "plainfix-sandbox" || data.runId !== runId) return null;

  if (data.type === "error") {
    return isString(data.message) ? { type: "error", message: data.message.slice(0, 500) } : null;
  }
  if (data.type !== "result") return null;

  const violations = parseRules(data.violations);
  const incomplete = parseRules(data.incomplete);
  if (!violations || !incomplete || typeof data.passCount !== "number") return null;

  const blocked = Array.isArray(data.blocked)
    ? data.blocked
        .filter((b): b is { directive: string; url: string } => isRecord(b) && isString(b.directive) && isString(b.url))
        .slice(0, 200)
    : [];

  return {
    type: "result",
    violations,
    incomplete,
    passCount: data.passCount,
    engineVersion: isString(data.engineVersion) ? data.engineVersion : "",
    blocked,
  };
}
