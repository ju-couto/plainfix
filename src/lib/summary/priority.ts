import type { Impact, RuleResult } from "@/lib/analysis/types";

/**
 * What to fix first. The rule is deliberately simple so it can be shown on
 * screen and checked by hand:
 *
 *   score = severity weight (from axe-core's impact) × number of affected elements
 *
 * Ties go to the more severe problem, then to the rule id (stable order).
 * No AI and no hidden heuristics are involved.
 */
export const IMPACT_WEIGHT: Record<Impact, number> = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
};

/** axe-core always sets an impact on violations; this is only a safe fallback. */
const UNKNOWN_IMPACT_WEIGHT = 1;

export interface PrioritisedRule {
  rule: RuleResult;
  weight: number;
  score: number;
  /** 1-based position in the list. */
  rank: number;
  /** Best-practice rules are axe-core recommendations, not WCAG requirements. */
  bestPractice: boolean;
}

export function impactWeight(impact: Impact | null): number {
  return impact ? IMPACT_WEIGHT[impact] : UNKNOWN_IMPACT_WEIGHT;
}

export function isBestPractice(rule: RuleResult): boolean {
  return rule.tags.includes("best-practice") && !rule.tags.some((t) => /^wcag\d/.test(t));
}

export function prioritise(rules: RuleResult[]): PrioritisedRule[] {
  return rules
    .map((rule) => {
      const weight = impactWeight(rule.impact);
      return { rule, weight, score: weight * rule.nodeCount, bestPractice: isBestPractice(rule) };
    })
    .sort((a, b) => b.score - a.score || b.weight - a.weight || a.rule.id.localeCompare(b.rule.id))
    .map((item, index) => ({ ...item, rank: index + 1 }));
}

export function totalElements(rules: RuleResult[]): number {
  return rules.reduce((sum, r) => sum + r.nodeCount, 0);
}
