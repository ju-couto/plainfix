import type { AnalysisResult, Impact, RuleResult } from "@/lib/analysis/types";
import { IMPACT_WEIGHT } from "./priority";

/**
 * Before/after comparison between two analyses of the same code.
 *
 * Problems are matched by axe-core rule id, not by element. Element selectors
 * change as soon as the code is edited (adding a wrapper shifts every
 * nth-child), so element-level matching would mislabel fixed problems as
 * "new". Rule-level matching is always right about whether a kind of problem
 * is gone, and the element counts show partial progress.
 */

export type RuleChange =
  /** The rule had violations before and has none now. */
  | "resolved"
  /** Still failing, on fewer elements. */
  | "improved"
  /** Still failing, same number of elements. */
  | "unchanged"
  /** Still failing, on more elements. */
  | "worse"
  /** Did not fail before, fails now. */
  | "new";

export interface RuleComparison {
  id: string;
  change: RuleChange;
  help: string;
  impact: Impact | null;
  elementsBefore: number;
  elementsAfter: number;
}

export interface Comparison {
  resolved: RuleComparison[];
  /** Still failing: improved, unchanged or worse. */
  remaining: RuleComparison[];
  new: RuleComparison[];
  elementsBefore: number;
  elementsAfter: number;
  /** The two analyses used different modes, so some rules ran in only one. */
  modeChanged: boolean;
}

function byId(rules: RuleResult[]): Map<string, RuleResult> {
  return new Map(rules.map((r) => [r.id, r]));
}

export function compareResults(before: AnalysisResult, after: AnalysisResult): Comparison {
  const beforeRules = byId(before.violations);
  const afterRules = byId(after.violations);

  const resolved: RuleComparison[] = [];
  const remaining: RuleComparison[] = [];
  const added: RuleComparison[] = [];

  for (const [id, prev] of beforeRules) {
    const next = afterRules.get(id);
    if (!next) {
      resolved.push({ id, change: "resolved", help: prev.help, impact: prev.impact, elementsBefore: prev.nodeCount, elementsAfter: 0 });
      continue;
    }
    const change: RuleChange =
      next.nodeCount < prev.nodeCount ? "improved" : next.nodeCount > prev.nodeCount ? "worse" : "unchanged";
    remaining.push({ id, change, help: next.help, impact: next.impact, elementsBefore: prev.nodeCount, elementsAfter: next.nodeCount });
  }

  for (const [id, next] of afterRules) {
    if (beforeRules.has(id)) continue;
    added.push({ id, change: "new", help: next.help, impact: next.impact, elementsBefore: 0, elementsAfter: next.nodeCount });
  }

  // Same order as the list of problems: most serious and widespread first.
  const weight = (r: RuleComparison) => IMPACT_WEIGHT[r.impact ?? "minor"] * Math.max(r.elementsBefore, r.elementsAfter);
  const byPriority = (a: RuleComparison, b: RuleComparison) => weight(b) - weight(a) || a.id.localeCompare(b.id);

  const sum = (rules: RuleResult[]) => rules.reduce((n, r) => n + r.nodeCount, 0);
  return {
    resolved: resolved.sort(byPriority),
    remaining: remaining.sort(byPriority),
    new: added.sort(byPriority),
    elementsBefore: sum(before.violations),
    elementsAfter: sum(after.violations),
    modeChanged: before.mode !== after.mode,
  };
}
