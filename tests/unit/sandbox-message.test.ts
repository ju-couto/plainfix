import { describe, expect, it } from "vitest";
import { parseSandboxMessage } from "@/lib/analysis/sandbox-message";

const rule = {
  id: "image-alt",
  impact: "critical",
  tags: ["wcag2a"],
  description: "d",
  help: "h",
  helpUrl: "https://dequeuniversity.com/rules/axe/4.14/image-alt",
  nodes: [{ target: ["img"], html: "<img>", failureSummary: "f", impact: "critical" }],
  nodeCount: 1,
};

const valid = {
  source: "plainfix-sandbox",
  runId: "r1",
  type: "result",
  violations: [rule],
  incomplete: [],
  passCount: 10,
  engineVersion: "4.14.1",
  blocked: [{ directive: "img-src", url: "https://x.example/a.png" }],
};

describe("parseSandboxMessage", () => {
  it("accepts a well-formed result", () => {
    const parsed = parseSandboxMessage(valid, "r1");
    expect(parsed?.type).toBe("result");
  });

  it("ignores messages for another run or from another source", () => {
    expect(parseSandboxMessage(valid, "other")).toBeNull();
    expect(parseSandboxMessage({ ...valid, source: "x" }, "r1")).toBeNull();
    expect(parseSandboxMessage("hello", "r1")).toBeNull();
  });

  it("rejects malformed rules", () => {
    expect(parseSandboxMessage({ ...valid, violations: [{ ...rule, nodes: "x" }] }, "r1")).toBeNull();
    expect(parseSandboxMessage({ ...valid, violations: [{ ...rule, id: 1 }] }, "r1")).toBeNull();
  });

  it("normalises unknown impacts and drops non-axe help links", () => {
    const parsed = parseSandboxMessage(
      { ...valid, violations: [{ ...rule, impact: "huge", helpUrl: "https://evil.example" }] },
      "r1",
    );
    expect(parsed?.type === "result" && parsed.violations[0]).toMatchObject({ impact: null, helpUrl: "" });
  });

  it("caps error message length", () => {
    const parsed = parseSandboxMessage({ source: "plainfix-sandbox", runId: "r1", type: "error", message: "x".repeat(2000) }, "r1");
    expect(parsed?.type === "error" && parsed.message.length).toBe(500);
  });
});
