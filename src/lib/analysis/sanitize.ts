import type {
  AnalysisInput,
  ExternalResource,
  ExternalResourceKind,
  RemovedItem,
  RemovedKind,
} from "./types";

/**
 * First line of defence for pasted code. The pasted HTML is untrusted, so
 * before it is rendered we remove everything that could run code or navigate,
 * and we record every external resource it tries to load.
 *
 * This is NOT the only barrier. The rendered document also gets a strict
 * Content-Security-Policy (only our nonce'd scripts may run, nothing may be
 * fetched) and lives in a sandboxed iframe with an opaque origin. Sanitising
 * keeps the output predictable and lets us tell the user what was skipped;
 * the CSP and the sandbox are what make a sanitiser bug harmless.
 */

export interface SanitizedDocument {
  /** Attributes kept on <html> (lang, dir, xml:lang). */
  htmlAttributes: Record<string, string>;
  bodyAttributes: Record<string, string>;
  headHtml: string;
  bodyHtml: string;
  /** The separate CSS field, made safe to place inside a <style> element. */
  userCss: string;
  removed: RemovedItem[];
  externalResources: ExternalResource[];
  /** True when a <meta http-equiv="refresh"> was removed. */
  hadMetaRefresh: boolean;
}

/** Elements removed entirely, with what we report for each. */
const REMOVED_ELEMENTS: Record<string, RemovedKind> = {
  script: "script",
  // <noscript> is parsed differently with scripting off (our DOMParser) and on
  // (the sandbox), a classic mutation-XSS vector. Its content would never be
  // shown in a browser with JavaScript anyway.
  noscript: "script",
  base: "base",
  link: "link",
  portal: "embedded-content",
  applet: "embedded-content",
};

/** Elements kept (axe has rules about them) but stripped of what they load. */
const NEUTRALISED_ELEMENTS = new Set(["iframe", "frame", "object", "embed"]);
const NEUTRALISED_ATTRIBUTES = ["src", "srcdoc", "data", "codebase", "archive"];

/** Attributes that may hold a URL that navigates or runs code. */
const URL_ATTRIBUTES = new Set([
  "href",
  "xlink:href",
  "src",
  "action",
  "formaction",
  "data",
  "poster",
  "background",
  "cite",
  "longdesc",
  "ping",
  "manifest",
  "lowsrc",
  "dynsrc",
  // SVG animation can set an attribute to a URL.
  "to",
  "from",
  "values",
]);

const KEPT_HTML_ATTRIBUTES = new Set(["lang", "dir", "xml:lang"]);

/** Whitespace and control characters browsers ignore inside URL schemes. */
const IGNORED_URL_CHARS = /[\u0000-\u0020\u007f-\u009f]/g;

export function isDangerousUrl(value: string, context: { asImage?: boolean } = {}): boolean {
  const compact = value.replace(IGNORED_URL_CHARS, "").toLowerCase();
  if (compact.startsWith("javascript:") || compact.startsWith("vbscript:")) {
    return true;
  }
  if (compact.startsWith("data:")) {
    // Images, fonts, audio and video as data: URLs are harmless and stay
    // allowed by the CSP. Anything else (text/html, application/*) is removed.
    // SVG is only accepted where it is displayed as an image (<img src>),
    // because an SVG opened as a document can contain script.
    if (context.asImage && compact.startsWith("data:image/svg+xml")) return false;
    return !/^data:(image\/(png|jpe?g|gif|webp|avif|bmp|x-icon)|font\/|audio\/|video\/)/.test(
      compact,
    );
  }
  return false;
}

const IMAGE_SOURCE_ELEMENTS = new Set(["img", "source", "input"]);

/** True for URLs that would hit the network (http, https, protocol-relative, relative paths). */
export function isExternalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.startsWith("#")) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("data:") || lower.startsWith("blob:")) return false;
  if (lower.startsWith("about:")) return false;
  return true;
}

const CSS_URL = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;
const CSS_IMPORT = /@import\s+(?:url\(\s*)?(['"]?)([^'")\s;]+)\1/gi;

export function findCssUrls(css: string): ExternalResource[] {
  const found: ExternalResource[] = [];
  for (const match of css.matchAll(CSS_IMPORT)) {
    if (isExternalUrl(match[2])) found.push({ kind: "stylesheet", url: match[2] });
  }
  for (const match of css.matchAll(CSS_URL)) {
    const url = match[2];
    if (!isExternalUrl(url)) continue;
    if (found.some((r) => r.url === url)) continue;
    found.push({ kind: guessCssResourceKind(css, match.index ?? 0), url });
  }
  return found;
}

function guessCssResourceKind(css: string, index: number): ExternalResourceKind {
  // Look back to the start of the current rule to see if we are in @font-face.
  const before = css.slice(Math.max(0, index - 400), index);
  const lastOpen = before.lastIndexOf("{");
  const header = before.slice(Math.max(0, before.lastIndexOf("}", lastOpen) + 1), lastOpen);
  return /@font-face/i.test(header) ? "font" : "image";
}

/**
 * The CSS field is placed inside a <style> element. A literal "</style" would
 * close it early and let the rest be parsed as HTML, so we break the sequence.
 * "<\/style" means the same thing inside CSS strings and is not a tag.
 */
export function escapeStyleContent(css: string): string {
  return css.replace(/<\/(style)/gi, "<\\/$1");
}

function srcsetUrls(value: string): string[] {
  return value
    .split(",")
    .map((candidate) => candidate.trim().split(/\s+/)[0] ?? "")
    .filter(Boolean);
}

class Report {
  private counts = new Map<RemovedKind, number>();
  private resources: ExternalResource[] = [];
  hadMetaRefresh = false;

  remove(kind: RemovedKind) {
    this.counts.set(kind, (this.counts.get(kind) ?? 0) + 1);
  }

  external(kind: ExternalResourceKind, url: string) {
    const clean = url.trim().slice(0, 300);
    if (!this.resources.some((r) => r.url === clean && r.kind === kind)) {
      this.resources.push({ kind, url: clean });
    }
  }

  removedItems(): RemovedItem[] {
    return [...this.counts.entries()].map(([kind, count]) => ({ kind, count }));
  }

  externalResources(): ExternalResource[] {
    return this.resources;
  }
}

function cleanElement(el: Element, report: Report): boolean {
  const name = el.localName.toLowerCase();

  const removedKind = REMOVED_ELEMENTS[name];
  if (removedKind) {
    if (name === "link") {
      const rel = (el.getAttribute("rel") ?? "").toLowerCase();
      const href = el.getAttribute("href") ?? "";
      if (rel.split(/\s+/).includes("stylesheet") && isExternalUrl(href)) {
        report.external("stylesheet", href);
      } else if (/\bpreload\b/.test(rel) && isExternalUrl(href)) {
        const as = (el.getAttribute("as") ?? "").toLowerCase();
        report.external(as === "font" ? "font" : as === "style" ? "stylesheet" : "other", href);
      }
    }
    report.remove(removedKind);
    el.remove();
    return false;
  }

  if (name === "meta" && el.hasAttribute("http-equiv")) {
    const kind = (el.getAttribute("http-equiv") ?? "").toLowerCase();
    if (kind === "refresh") report.hadMetaRefresh = true;
    report.remove(kind === "refresh" ? "meta-refresh" : "meta-http-equiv");
    el.remove();
    return false;
  }

  if (NEUTRALISED_ELEMENTS.has(name)) {
    let hadSource = false;
    for (const attr of NEUTRALISED_ATTRIBUTES) {
      const value = el.getAttribute(attr);
      if (value === null) continue;
      if (attr !== "srcdoc" && isExternalUrl(value)) report.external("frame", value);
      el.removeAttribute(attr);
      hadSource = true;
    }
    if (hadSource) report.remove("embedded-content");
    if (name === "iframe" || name === "frame") el.setAttribute("sandbox", "");
  }

  for (const attr of [...el.attributes]) {
    const attrName = attr.name.toLowerCase();

    if (attrName.startsWith("on")) {
      report.remove("event-handler");
      el.removeAttribute(attr.name);
      continue;
    }

    const asImage = IMAGE_SOURCE_ELEMENTS.has(name) && attrName === "src";
    if (URL_ATTRIBUTES.has(attrName) && isDangerousUrl(attr.value, { asImage })) {
      report.remove("javascript-url");
      el.removeAttribute(attr.name);
      continue;
    }

    if (attrName === "srcset" || attrName === "imagesrcset") {
      if (srcsetUrls(attr.value).some((url) => isDangerousUrl(url, { asImage: true }))) {
        report.remove("javascript-url");
        el.removeAttribute(attr.name);
        continue;
      }
      for (const url of srcsetUrls(attr.value)) {
        if (isExternalUrl(url)) report.external("image", url);
      }
    }

    if (attrName === "style") {
      for (const r of findCssUrls(attr.value)) report.external(r.kind, r.url);
    }
  }

  recordLoadedResource(el, name, report);

  if (name === "style") {
    for (const r of findCssUrls(el.textContent ?? "")) report.external(r.kind, r.url);
  }

  return true;
}

/** Records resources the element would fetch. The attribute stays (the CSP blocks the load). */
function recordLoadedResource(el: Element, name: string, report: Report) {
  const src = el.getAttribute("src");
  if (src !== null && isExternalUrl(src)) {
    if (name === "img" || (name === "input" && el.getAttribute("type")?.toLowerCase() === "image")) {
      report.external("image", src);
    } else if (["video", "audio", "source", "track"].includes(name)) {
      report.external(name === "source" && el.parentElement?.localName === "picture" ? "image" : "media", src);
    }
  }
  const poster = el.getAttribute("poster");
  if (poster !== null && isExternalUrl(poster)) report.external("image", poster);

  const background = el.getAttribute("background");
  if (background !== null && isExternalUrl(background)) report.external("image", background);

  // SVG <image href> and <use href="file.svg#id"> load external files.
  if (name === "image" || name === "use" || name === "feimage") {
    const href = el.getAttribute("href") ?? el.getAttribute("xlink:href");
    if (href !== null && isExternalUrl(href)) report.external(name === "use" ? "other" : "image", href);
  }
}

function cleanTree(root: ParentNode, report: Report) {
  // Snapshot first: we mutate the tree while walking it.
  for (const el of [...root.querySelectorAll("*")]) {
    // Skip descendants of an element that was already removed.
    if (!root.contains(el)) continue;
    const kept = cleanElement(el, report);
    if (kept && el.localName === "template") {
      cleanTree((el as HTMLTemplateElement).content, report);
    }
  }
}

function attributesOf(el: Element, keep?: Set<string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const attr of el.attributes) {
    if (!keep || keep.has(attr.name.toLowerCase())) out[attr.name] = attr.value;
  }
  return out;
}

export function sanitizeInput(input: AnalysisInput, parser: DOMParser = new DOMParser()): SanitizedDocument {
  const report = new Report();

  let doc: Document;
  if (input.mode === "page") {
    doc = parser.parseFromString(input.html, "text/html");
  } else {
    // A fragment goes inside <body> of an empty document. Using innerHTML on a
    // DOMParser document never runs scripts.
    doc = parser.parseFromString("<!DOCTYPE html><html><head></head><body></body></html>", "text/html");
    doc.body.innerHTML = input.html;
  }

  cleanTree(doc, report);

  for (const r of findCssUrls(input.css)) report.external(r.kind, r.url);

  return {
    htmlAttributes: input.mode === "page" ? attributesOf(doc.documentElement, KEPT_HTML_ATTRIBUTES) : {},
    bodyAttributes: attributesOf(doc.body),
    headHtml: doc.head.innerHTML,
    bodyHtml: doc.body.innerHTML,
    userCss: escapeStyleContent(input.css),
    removed: report.removedItems(),
    externalResources: report.externalResources(),
    hadMetaRefresh: report.hadMetaRefresh,
  };
}
