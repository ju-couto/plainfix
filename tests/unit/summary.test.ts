import { describe, expect, it } from "vitest";
import { translateRule } from "@/lib/analysis/axe-locale";
import type { AnalysisResult, RuleResult } from "@/lib/analysis/types";
import { compareResults } from "@/lib/summary/compare";
import { locateElement } from "@/lib/summary/locate";
import { isBestPractice, prioritise } from "@/lib/summary/priority";

function rule(id: string, impact: RuleResult["impact"], nodeCount: number, tags = ["wcag2a"]): RuleResult {
  return { id, impact, tags, description: "", help: id, helpUrl: "", nodes: [], nodeCount };
}

function result(violations: RuleResult[], mode: "fragment" | "page" = "fragment"): AnalysisResult {
  return {
    mode,
    violations,
    needsReview: [],
    passedRuleCount: 0,
    notEvaluated: [],
    removed: [],
    externalResources: [],
    engineVersion: "4.14.1",
    durationMs: 1,
  };
}

describe("prioritise", () => {
  it("orders by severity weight × affected elements", () => {
    const ranked = prioritise([
      rule("image-alt", "critical", 1), // 4
      rule("color-contrast", "serious", 10), // 30
      rule("label", "critical", 3), // 12
      rule("region", "moderate", 1, ["cat.keyboard", "best-practice"]), // 2
    ]);
    expect(ranked.map((r) => [r.rule.id, r.score, r.rank])).toEqual([
      ["color-contrast", 30, 1],
      ["label", 12, 2],
      ["image-alt", 4, 3],
      ["region", 2, 4],
    ]);
  });

  it("breaks ties by severity, then by rule id", () => {
    const ranked = prioritise([rule("b", "moderate", 2), rule("a", "critical", 1), rule("c", "moderate", 2)]);
    expect(ranked.map((r) => r.rule.id)).toEqual(["a", "b", "c"]);
  });

  it("marks best-practice rules that are not WCAG criteria", () => {
    expect(isBestPractice(rule("region", "moderate", 1, ["best-practice"]))).toBe(true);
    expect(isBestPractice(rule("x", "moderate", 1, ["wcag2a", "best-practice"]))).toBe(false);
  });
});

describe("compareResults", () => {
  it("classifies rules as resolved, remaining (with direction) and new", () => {
    const before = result([rule("image-alt", "critical", 1), rule("color-contrast", "serious", 5), rule("label", "critical", 2), rule("list", "serious", 1)]);
    const after = result([rule("color-contrast", "serious", 2), rule("label", "critical", 2), rule("list", "serious", 3), rule("button-name", "critical", 1)]);
    const c = compareResults(before, after);
    expect(c.resolved.map((r) => r.id)).toEqual(["image-alt"]);
    // Ordered like the list of problems: severity × the larger element count.
    expect(c.remaining.map((r) => [r.id, r.change])).toEqual([
      ["color-contrast", "improved"], // 3 × 5
      ["list", "worse"], // 3 × 3
      ["label", "unchanged"], // 4 × 2
    ]);
    expect(c.new.map((r) => r.id)).toEqual(["button-name"]);
    expect([c.elementsBefore, c.elementsAfter]).toEqual([9, 8]);
    expect(c.modeChanged).toBe(false);
  });

  it("flags a change of mode between the two runs", () => {
    expect(compareResults(result([], "fragment"), result([], "page")).modeChanged).toBe(true);
  });
});

describe("locateElement", () => {
  const source = `<div>
  <img src="a.png" class="hero">
  <img src='b.png' class='thumb'>
  <button onclick="go()">Go</button>
</div>`;

  it("finds an exact opening tag", () => {
    const range = locateElement(source, '<img src="a.png" class="hero">');
    expect(range && source.slice(range.start, range.end)).toBe('<img src="a.png" class="hero">');
  });

  it("finds a tag written with different quotes", () => {
    const range = locateElement(source, '<img src="b.png" class="thumb">');
    expect(range && source.slice(range.start, range.end)).toBe("<img src='b.png' class='thumb'>");
  });

  it("finds a tag whose attributes were removed by the sanitiser", () => {
    const range = locateElement(source, "<button>Go</button>");
    expect(range && source.slice(range.start, range.end)).toBe('<button onclick="go()">');
  });

  it("returns null when it cannot tell elements apart or the tag is absent", () => {
    expect(locateElement("<p>a</p><p>b</p>", "<p>c</p>")).toBeNull();
    expect(locateElement(source, "<table></table>")).toBeNull();
  });
});

describe("translateRule", () => {
  it("replaces name and description when a translation exists", () => {
    const r = rule("image-alt", "critical", 1);
    expect(translateRule(r, { "image-alt": { help: "Imagens devem ter texto alternativo" } }).help).toBe(
      "Imagens devem ter texto alternativo",
    );
  });
  it("keeps axe-core's English otherwise", () => {
    const r = rule("x", "minor", 1);
    expect(translateRule(r, null)).toBe(r);
    expect(translateRule(r, { y: { help: "z" } })).toBe(r);
  });
});
