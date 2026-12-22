import { describe, expect, it } from "vitest";
import {
  escapeStyleContent,
  findCssUrls,
  isDangerousUrl,
  isExternalUrl,
  sanitizeInput,
} from "@/lib/analysis/sanitize";

const fragment = (html: string, css = "") => sanitizeInput({ html, css, mode: "fragment" });
const page = (html: string, css = "") => sanitizeInput({ html, css, mode: "page" });
const removedCount = (result: ReturnType<typeof fragment>, kind: string) =>
  result.removed.find((r) => r.kind === kind)?.count ?? 0;

describe("isDangerousUrl", () => {
  it.each([
    "javascript:alert(1)",
    "  JavaScript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\u0000javascript:alert(1)",
    "vbscript:msgbox(1)",
    "data:text/html,<script>alert(1)</script>",
    "data:application/javascript,alert(1)",
    "data:image/svg+xml,<svg onload=alert(1)>",
  ])("flags %j", (url) => {
    expect(isDangerousUrl(url)).toBe(true);
  });

  it.each(["https://example.com", "#top", "/path", "data:image/png;base64,AAAA", "data:font/woff2;base64,AAAA"])(
    "allows %j",
    (url) => {
      expect(isDangerousUrl(url)).toBe(false);
    },
  );

  it("allows SVG data URLs only where they are displayed as images", () => {
    expect(isDangerousUrl("data:image/svg+xml,%3Csvg%3E", { asImage: true })).toBe(false);
    expect(isDangerousUrl("data:image/svg+xml,%3Csvg%3E")).toBe(true);
  });
});

describe("isExternalUrl", () => {
  it("treats fragments, data and blob URLs as local", () => {
    expect(isExternalUrl("#a")).toBe(false);
    expect(isExternalUrl("data:image/png;base64,AA")).toBe(false);
    expect(isExternalUrl("blob:abc")).toBe(false);
    expect(isExternalUrl("")).toBe(false);
  });
  it("treats absolute, protocol-relative and relative URLs as external", () => {
    expect(isExternalUrl("https://cdn.example/a.png")).toBe(true);
    expect(isExternalUrl("//cdn.example/a.png")).toBe(true);
    expect(isExternalUrl("images/a.png")).toBe(true);
  });
});

describe("findCssUrls", () => {
  it("finds images, fonts and imports", () => {
    const css = `@import url("https://fonts.example/a.css");
      @import 'b.css';
      .hero { background: url(https://img.example/hero.jpg) }
      @font-face { font-family: X; src: url('https://fonts.example/x.woff2') format('woff2'); }
      .ok { background: url(data:image/png;base64,AA) }`;
    expect(findCssUrls(css)).toEqual([
      { kind: "stylesheet", url: "https://fonts.example/a.css" },
      { kind: "stylesheet", url: "b.css" },
      { kind: "image", url: "https://img.example/hero.jpg" },
      { kind: "font", url: "https://fonts.example/x.woff2" },
    ]);
  });
});

describe("escapeStyleContent", () => {
  it("prevents closing the style element from inside CSS", () => {
    const css = "a{}</style><script>alert(1)</script>";
    expect(escapeStyleContent(css)).not.toMatch(/<\/style/i);
    expect(escapeStyleContent("a{}</STYLE >")).not.toMatch(/<\/style/i);
  });
});

describe("sanitizeInput", () => {
  it("removes script elements, including inside SVG", () => {
    const result = fragment(`<p>Hi</p><script>alert(1)</script><svg><script>alert(2)</script></svg>`);
    expect(result.bodyHtml).not.toMatch(/<script/i);
    expect(removedCount(result, "script")).toBe(2);
  });

  it("removes every inline event handler", () => {
    const result = fragment(`<img src=x onerror="alert(1)"><div onclick="x()" onMouseOver="y()">a</div><svg onload="z()"></svg>`);
    expect(result.bodyHtml).not.toMatch(/\son\w+=/i);
    expect(removedCount(result, "event-handler")).toBe(4);
  });

  it("removes handlers on <body> in page mode", () => {
    const result = page(`<!DOCTYPE html><html><body onload="alert(1)"><p>x</p></body></html>`);
    expect(result.bodyAttributes).toEqual({});
  });

  it("removes javascript: and similar URLs from links, forms and SVG", () => {
    const result = fragment(`
      <a href="javascript:alert(1)">a</a>
      <form action="javascript:alert(2)"><button formaction="javascript:alert(3)">b</button></form>
      <svg><a xlink:href="javascript:alert(4)"><text>c</text></a>
      <animate attributeName="href" to="javascript:alert(5)"/></svg>
      <iframe src="data:text/html,<script>alert(6)</script>"></iframe>`);
    expect(result.bodyHtml.toLowerCase()).not.toContain("javascript:");
    expect(result.bodyHtml).not.toContain("data:text/html");
  });

  it("keeps the link text and element so link rules still run", () => {
    const result = fragment(`<a href="javascript:void(0)">Read more</a>`);
    expect(result.bodyHtml).toBe("<a>Read more</a>");
  });

  it("removes base, meta http-equiv and link elements", () => {
    const result = page(`<!DOCTYPE html><html><head>
      <base href="https://evil.example/">
      <meta http-equiv="refresh" content="0;url=https://evil.example">
      <meta http-equiv="Content-Security-Policy" content="default-src *">
      <link rel="stylesheet" href="https://cdn.example/site.css">
      <link rel="prefetch" href="https://cdn.example/next.html">
      <meta name="viewport" content="width=device-width">
      </head><body></body></html>`);
    expect(result.headHtml).not.toMatch(/<base|http-equiv|<link/i);
    expect(result.headHtml).toContain('name="viewport"');
    expect(result.hadMetaRefresh).toBe(true);
    expect(result.externalResources).toContainEqual({ kind: "stylesheet", url: "https://cdn.example/site.css" });
  });

  it("keeps iframes and objects as empty sandboxed shells", () => {
    const result = fragment(`<iframe src="https://evil.example" title="Map"></iframe><object data="https://evil.example/x.swf"></object><embed src="x.swf">`);
    expect(result.bodyHtml).toContain('<iframe title="Map" sandbox=""></iframe>');
    expect(result.bodyHtml).not.toMatch(/https:\/\/evil|x\.swf/);
    expect(result.externalResources.map((r) => r.kind)).toEqual(["frame", "frame", "frame"]);
  });

  it("records external images but keeps the element and its alt", () => {
    const result = fragment(`<img src="https://img.example/a.png" alt="A cat"><img srcset="https://img.example/b.png 2x">`);
    expect(result.bodyHtml).toContain('alt="A cat"');
    expect(result.externalResources).toEqual([
      { kind: "image", url: "https://img.example/a.png" },
      { kind: "image", url: "https://img.example/b.png" },
    ]);
  });

  it("records URLs inside style attributes, style elements and the CSS field", () => {
    const result = fragment(
      `<div style="background:url(https://img.example/bg.jpg)"></div><style>@import "https://cdn.example/x.css";</style>`,
      `body { background: url("https://img.example/body.jpg") }`,
    );
    expect(result.externalResources.map((r) => r.url)).toEqual([
      "https://img.example/bg.jpg",
      "https://cdn.example/x.css",
      "https://img.example/body.jpg",
    ]);
  });

  it("sanitises template content too", () => {
    const result = fragment(`<template><img src=x onerror="alert(1)"><script>alert(2)</script></template>`);
    expect(result.bodyHtml).not.toMatch(/onerror|<script/i);
  });

  it("keeps only lang, dir and xml:lang on <html>", () => {
    const result = page(`<!DOCTYPE html><html lang="pt-BR" dir="ltr" manifest="x.appcache" onclick="x()"><body></body></html>`);
    expect(result.htmlAttributes).toEqual({ lang: "pt-BR", dir: "ltr" });
  });

  it("does not keep a fragment's own html attributes", () => {
    expect(fragment(`<p>x</p>`).htmlAttributes).toEqual({});
  });

  it("does not execute anything while parsing", () => {
    (globalThis as Record<string, unknown>).__pwned = false;
    fragment(`<img src=x onerror="globalThis.__pwned = true"><script>globalThis.__pwned = true</script>`);
    expect((globalThis as Record<string, unknown>).__pwned).toBe(false);
  });
});

describe("mutation XSS", () => {
  it("removes <noscript>, whose parsing changes when scripting is on", () => {
    const result = fragment(`<noscript><p title="</noscript><img src=x onerror=alert(1)>"></p></noscript>`);
    expect(result.bodyHtml).not.toMatch(/noscript|onerror/i);
  });
});
