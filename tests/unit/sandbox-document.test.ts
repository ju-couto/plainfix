import { describe, expect, it } from "vitest";
import { disabledRules, notEvaluatedRules } from "@/lib/analysis/rules";
import { axeRunOptions, buildSandboxDocument, contentSecurityPolicy, escapeInlineScript } from "@/lib/analysis/sandbox-document";
import { sanitizeInput } from "@/lib/analysis/sanitize";

const config = { runId: "run1", parentOrigin: "http://localhost:3000", disabledRules: [], locale: null };

function build(html: string, css = "", mode: "fragment" | "page" = "fragment") {
  return buildSandboxDocument(sanitizeInput({ html, css, mode }), {
    nonce: "NONCE123",
    axeSource: "window.axe = {};",
    config,
  });
}

describe("contentSecurityPolicy", () => {
  it("blocks everything except nonce'd scripts, inline styles and data: media", () => {
    const csp = contentSecurityPolicy("abc");
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'nonce-abc'");
    expect(csp).not.toContain("unsafe-inline' 'nonce");
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
    expect(csp).toContain("img-src data:");
  });
});

describe("buildSandboxDocument", () => {
  it("puts the CSP before any pasted content", () => {
    const doc = build("<p>x</p>", "", "fragment");
    const cspIndex = doc.indexOf("Content-Security-Policy");
    expect(cspIndex).toBeGreaterThan(-1);
    expect(cspIndex).toBeLessThan(doc.indexOf("<p>x</p>"));
    expect(doc.indexOf("<head>")).toBeLessThan(cspIndex);
  });

  it("puts the CSP before pasted <head> content in page mode", () => {
    const doc = build(`<!DOCTYPE html><html lang="en"><head><style>p{}</style></head><body></body></html>`, "", "page");
    expect(doc.indexOf("Content-Security-Policy")).toBeLessThan(doc.indexOf("<style>p{}</style>"));
    expect(doc).toContain('<html lang="en">');
  });

  it("only our two scripts carry the nonce", () => {
    const doc = build(`<p>x</p><script nonce="NONCE123">alert(1)</script>`);
    expect(doc.match(/nonce="NONCE123"/g)).toHaveLength(2);
    expect(doc).not.toContain("alert(1)");
  });

  it("cannot be broken out of through the CSS field", () => {
    const doc = build("<p>x</p>", "p{}</style><script>alert(1)</script>");
    const parsed = new DOMParser().parseFromString(doc, "text/html");
    const scripts = [...parsed.querySelectorAll("script")];
    expect(scripts).toHaveLength(2);
    expect(scripts.every((s) => s.getAttribute("nonce") === "NONCE123")).toBe(true);
  });

  it("escapes attribute values on <html> and <body>", () => {
    const doc = build(`<!DOCTYPE html><html lang='en"><script>alert(1)</script>'><body class='a"b'></body></html>`, "", "page");
    const parsed = new DOMParser().parseFromString(doc, "text/html");
    expect(parsed.querySelectorAll("script")).toHaveLength(2);
    expect(parsed.body.className).toBe('a"b');
  });

  it("keeps a literal </script> inside the engine source from closing the tag", () => {
    expect(escapeInlineScript('var s = "</script><img>";')).toBe('var s = "<\\/script><img>";');
  });
});

describe("rules", () => {
  it("switches page-level rules off for fragments only", () => {
    expect(disabledRules("page")).toEqual([]);
    expect(disabledRules("fragment")).toContain("document-title");
    expect(disabledRules("fragment")).toContain("region");
    expect(disabledRules("fragment")).not.toContain("color-contrast");
  });

  it("lists what was not evaluated and why", () => {
    expect(notEvaluatedRules("fragment", false).every((r) => r.reason === "page-level-rule")).toBe(true);
    expect(notEvaluatedRules("page", true)).toEqual([{ ruleId: "meta-refresh", reason: "removed-for-safety" }]);
  });

  it("passes disabled rules to axe-core", () => {
    const options = axeRunOptions(["region"]);
    expect(options.rules).toEqual({ region: { enabled: false } });
    expect(options.iframes).toBe(false);
  });
});
