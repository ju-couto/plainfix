import { describe, expect, it } from "vitest";
import type { AnalysisResult, RuleResult } from "@/lib/analysis/types";
import { buildMarkdownReport } from "@/lib/report/markdown";
import { compareResults } from "@/lib/summary/compare";

function rule(id: string, impact: RuleResult["impact"], nodeCount: number): RuleResult {
  return {
    id,
    impact,
    tags: ["wcag2a"],
    description: `${id} description`,
    help: `${id} help`,
    helpUrl: `https://dequeuniversity.com/rules/axe/4.14/${id}`,
    nodes: Array.from({ length: Math.min(nodeCount, 7) }, (_, i) => ({
      target: [`#el-${i}`],
      html: "<img>",
      failureSummary: "",
      impact,
    })),
    nodeCount,
  };
}

const base: AnalysisResult = {
  mode: "fragment",
  violations: [rule("image-alt", "critical", 1), rule("color-contrast", "serious", 7), rule("x-unknown", "minor", 1)],
  needsReview: [rule("color-contrast", "serious", 2)],
  passedRuleCount: 20,
  notEvaluated: [{ ruleId: "document-title", reason: "page-level-rule" }],
  removed: [{ kind: "script", count: 1 }],
  externalResources: [{ kind: "image", url: "https://img.example/a.png" }],
  engineVersion: "4.14.1",
  durationMs: 120,
};

const report = (overrides: Partial<Parameters<typeof buildMarkdownReport>[0]> = {}) =>
  buildMarkdownReport({ result: base, comparison: null, locale: "en", date: "22 December 2026", ruleTexts: null, ...overrides });

describe("buildMarkdownReport", () => {
  it("always includes the limits notice", () => {
    expect(report()).toContain("Zero violations does not mean a page is accessible");
    expect(report({ result: { ...base, violations: [] } })).toContain("Zero violations does not mean a page is accessible");
    expect(report({ locale: "pt-BR" })).toContain("Zero violações não significa que a página é acessível");
  });

  it("lists problems in priority order with the criterion and the calculation", () => {
    const md = report();
    expect(md).toContain("severity × number of affected elements");
    const contrast = md.indexOf("1. Text is hard to read against its background");
    const alt = md.indexOf("2. Image has no text alternative");
    expect(contrast).toBeGreaterThan(-1);
    expect(alt).toBeGreaterThan(contrast);
    expect(md).toContain("Priority 21 = severity 3 × 7");
  });

  it("uses the plain-language explanation, or axe-core's description when there is none", () => {
    const md = report();
    expect(md).toContain("**Who is affected:** People who use a screen reader");
    expect(md).toContain("x-unknown description");
  });

  it("caps the element list and says how many more there are", () => {
    expect(report()).toContain("…and 2 more.");
  });

  it("includes needs-review, not evaluated, external files and removed content", () => {
    const md = report();
    expect(md).toContain("## Needs a human check");
    expect(md).toContain("## Not evaluated");
    expect(md).toContain("`https://img.example/a.png`");
    expect(md).toContain("Scripts: 1");
  });

  it("adds the before/after when there is a comparison", () => {
    const after: AnalysisResult = { ...base, violations: [rule("color-contrast", "serious", 3), rule("button-name", "critical", 1)] };
    const md = report({ result: after, comparison: compareResults(base, after) });
    expect(md).toContain("## Before and after");
    expect(md).toContain("### Resolved: 2");
    expect(md).toContain("### New: 1");
    expect(md.indexOf("## Before and after")).toBeLessThan(md.indexOf("## Results"));
  });

  it("keeps pasted code from breaking the Markdown", () => {
    const tricky = { ...rule("image-alt", "critical", 1), nodes: [{ target: ["a[title=`x`]"], html: "", failureSummary: "", impact: null }] };
    const md = report({ result: { ...base, violations: [tricky] } });
    expect(md).toContain("`` a[title=`x`] ``");
  });
});
