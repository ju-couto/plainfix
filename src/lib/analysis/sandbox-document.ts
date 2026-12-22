import type { RunOptions } from "axe-core";
import { MAX_NODE_HTML_CHARS, MAX_NODES_PER_RULE } from "./limits";
import { RULE_TAGS } from "./rules";
import type { SanitizedDocument } from "./sanitize";

/**
 * Builds the HTML document that is rendered inside the sandboxed iframe.
 *
 * Layers of isolation, from outside in:
 * 1. The iframe has sandbox="allow-scripts" and NOT allow-same-origin, so the
 *    document gets an opaque origin: it cannot read our page, cookies or storage.
 * 2. A Content-Security-Policy meta tag is the first thing in <head>. Only
 *    scripts carrying a random per-run nonce may run (axe-core and our runner).
 *    Inline handlers and javascript: URLs are blocked, and default-src 'none'
 *    stops every network request: images, fonts, stylesheets, fetch, frames.
 * 3. The pasted markup was already sanitised (see sanitize.ts).
 */

export interface SandboxConfig {
  runId: string;
  parentOrigin: string;
  disabledRules: string[];
  /** axe-core locale object (e.g. pt_BR.json), or null for English. */
  locale: unknown | null;
}

export function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'unsafe-inline'",
    "img-src data:",
    "font-src data:",
    "media-src data:",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ");
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function serializeAttributes(attributes: Record<string, string>): string {
  return Object.entries(attributes)
    .filter(([name]) => /^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/.test(name))
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join("");
}

/** Makes a script safe to inline: a literal "</script" would end the element early. */
export function escapeInlineScript(source: string): string {
  return source.replace(/<\/(script)/gi, "<\\/$1");
}

/** JSON that can be embedded in a script without breaking out of it. */
function inlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function axeRunOptions(disabledRules: string[]): RunOptions {
  return {
    runOnly: { type: "tag", values: [...RULE_TAGS] },
    rules: Object.fromEntries(disabledRules.map((id) => [id, { enabled: false }])),
    resultTypes: ["violations", "incomplete"],
    // Nested frames were emptied by the sanitiser; do not wait for them.
    iframes: false,
    elementRef: false,
    ancestry: false,
    xpath: false,
  };
}

/**
 * The runner executes inside the sandbox. It waits for layout and fonts, runs
 * axe-core on the whole document, trims the result and posts it to the parent.
 * Written as plain ES5-ish JS because it is inlined as text, not bundled.
 */
function runnerSource(config: SandboxConfig): string {
  const settings = {
    runId: config.runId,
    parentOrigin: config.parentOrigin,
    locale: config.locale,
    runOptions: axeRunOptions(config.disabledRules),
    maxNodes: MAX_NODES_PER_RULE,
    maxHtml: MAX_NODE_HTML_CHARS,
  };
  return `(function () {
  "use strict";
  var cfg = ${inlineJson(settings)};
  var blocked = [];
  document.addEventListener("securitypolicyviolation", function (e) {
    if (blocked.length < 200) {
      blocked.push({ directive: String(e.effectiveDirective || ""), url: String(e.blockedURI || "").slice(0, 300) });
    }
  });
  function send(message) {
    message.source = "plainfix-sandbox";
    message.runId = cfg.runId;
    parent.postMessage(message, cfg.parentOrigin);
  }
  function target(t) { return Array.isArray(t) ? t.join(" >>> ") : String(t); }
  function slimNode(n) {
    return {
      target: (n.target || []).map(target),
      html: String(n.html || "").slice(0, cfg.maxHtml),
      failureSummary: String(n.failureSummary || "").slice(0, 1200),
      impact: n.impact || null
    };
  }
  function slimRule(r) {
    return {
      id: r.id, impact: r.impact || null, tags: r.tags || [],
      description: r.description || "", help: r.help || "", helpUrl: r.helpUrl || "",
      nodes: (r.nodes || []).slice(0, cfg.maxNodes).map(slimNode),
      nodeCount: (r.nodes || []).length
    };
  }
  function run() {
    try {
      if (cfg.locale) { axe.configure({ locale: cfg.locale }); }
      axe.run(document, cfg.runOptions).then(function (res) {
        send({
          type: "result",
          violations: res.violations.map(slimRule),
          incomplete: res.incomplete.map(slimRule),
          passCount: res.passes.length,
          engineVersion: (res.testEngine && res.testEngine.version) || "",
          blocked: blocked
        });
      }, function (err) {
        send({ type: "error", message: String((err && err.message) || err) });
      });
    } catch (err) {
      send({ type: "error", message: String((err && err.message) || err) });
    }
  }
  function ready() {
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(function () { setTimeout(run, 0); });
  }
  if (document.readyState === "complete") { ready(); } else { window.addEventListener("load", ready); }
})();`;
}

export function buildSandboxDocument(
  sanitized: SanitizedDocument,
  options: { nonce: string; axeSource: string; config: SandboxConfig },
): string {
  const { nonce, axeSource, config } = options;
  return [
    "<!DOCTYPE html>",
    `<html${serializeAttributes(sanitized.htmlAttributes)}>`,
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(contentSecurityPolicy(nonce))}">`,
    sanitized.headHtml,
    sanitized.userCss.trim() ? `<style>${sanitized.userCss}</style>` : "",
    `<script nonce="${nonce}">${escapeInlineScript(axeSource)}</script>`,
    `<script nonce="${nonce}">${escapeInlineScript(runnerSource(config))}</script>`,
    "</head>",
    `<body${serializeAttributes(sanitized.bodyAttributes)}>`,
    sanitized.bodyHtml,
    "</body>",
    "</html>",
  ].join("\n");
}
