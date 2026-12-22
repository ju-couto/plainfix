import type { AnalysisMode, NotEvaluatedRule } from "./types";

/**
 * Which axe-core rules run. We check WCAG 2.0 and 2.1, levels A and AA, plus
 * axe-core's "best-practice" rules (landmarks, heading order...), which are
 * reported with their tag so the UI can say they are not WCAG failures.
 */
export const RULE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "best-practice",
] as const;

/**
 * Rules that only make sense for a complete document. In a fragment there is
 * no real <title>, <html lang> or page structure, so flagging them would be
 * noise. They are switched off and listed as "not evaluated" instead.
 */
export const PAGE_LEVEL_RULES = [
  "document-title",
  "html-has-lang",
  "html-lang-valid",
  "html-xml-lang-mismatch",
  "landmark-one-main",
  "region",
  "page-has-heading-one",
  "bypass",
  "meta-viewport",
  "meta-viewport-large",
] as const;

export function disabledRules(mode: AnalysisMode): string[] {
  return mode === "fragment" ? [...PAGE_LEVEL_RULES] : [];
}

export function notEvaluatedRules(mode: AnalysisMode, hadMetaRefresh: boolean): NotEvaluatedRule[] {
  const list: NotEvaluatedRule[] = disabledRules(mode).map((ruleId) => ({
    ruleId,
    reason: "page-level-rule",
  }));
  if (hadMetaRefresh) {
    list.push({ ruleId: "meta-refresh", reason: "removed-for-safety" });
  }
  return list;
}
