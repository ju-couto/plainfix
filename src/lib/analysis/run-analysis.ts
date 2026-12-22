import { ANALYSIS_TIMEOUT_MS, MAX_INPUT_BYTES, SANDBOX_VIEWPORT, byteLength } from "./limits";
import { disabledRules, notEvaluatedRules } from "./rules";
import { buildSandboxDocument } from "./sandbox-document";
import { parseSandboxMessage } from "./sandbox-message";
import { sanitizeInput } from "./sanitize";
import type { AnalysisInput, AnalysisResult, ExternalResource, ExternalResourceKind } from "./types";

export type AnalysisErrorCode = "too-large" | "empty" | "timeout" | "aborted" | "engine" | "load-failed";

export class AnalysisError extends Error {
  constructor(
    public readonly code: AnalysisErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AnalysisError";
  }
}

export type AxeLocale = "en" | "pt-BR";

const assetCache = new Map<string, Promise<string>>();

function loadAsset(path: string): Promise<string> {
  let pending = assetCache.get(path);
  if (!pending) {
    pending = fetch(path).then((res) => {
      if (!res.ok) throw new AnalysisError("load-failed", `Could not load ${path} (${res.status})`);
      return res.text();
    });
    pending.catch(() => assetCache.delete(path));
    assetCache.set(path, pending);
  }
  return pending;
}

function randomToken(bytes: number): string {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...values)).replace(/[^a-zA-Z0-9]/g, "");
}

function kindFromDirective(directive: string): ExternalResourceKind {
  if (directive.startsWith("img")) return "image";
  if (directive.startsWith("font")) return "font";
  if (directive.startsWith("style")) return "stylesheet";
  if (directive.startsWith("media")) return "media";
  if (directive.startsWith("frame") || directive.startsWith("child") || directive.startsWith("object")) return "frame";
  return "other";
}

function mergeResources(
  found: ExternalResource[],
  blocked: { directive: string; url: string }[],
): ExternalResource[] {
  const merged = [...found];
  for (const b of blocked) {
    // Inline violations ("inline", "eval") are our own policy at work, not external loads.
    if (!/^https?:|^\/\//i.test(b.url)) continue;
    if (merged.some((r) => r.url === b.url)) continue;
    merged.push({ kind: kindFromDirective(b.directive), url: b.url });
  }
  return merged;
}

export function validateInput(input: AnalysisInput): void {
  if (input.html.trim() === "") {
    throw new AnalysisError("empty", "There is no HTML to analyse.");
  }
  const size = byteLength(input.html) + byteLength(input.css);
  if (size > MAX_INPUT_BYTES) {
    throw new AnalysisError("too-large", `The code is ${size} bytes; the limit is ${MAX_INPUT_BYTES}.`);
  }
}

/**
 * Runs axe-core on the pasted code inside a throwaway sandboxed iframe and
 * resolves with a trimmed, validated result. The iframe is removed afterwards,
 * so the pasted content never stays on the page or in the tab order.
 */
export async function runAnalysis(
  input: AnalysisInput,
  options: { locale?: AxeLocale; signal?: AbortSignal; timeoutMs?: number; basePath?: string } = {},
): Promise<AnalysisResult> {
  validateInput(input);
  const started = performance.now();
  const base = options.basePath ?? "";

  const sanitized = sanitizeInput(input);
  const [axeSource, localeText] = await Promise.all([
    loadAsset(`${base}/vendor/axe/axe.min.js`),
    options.locale === "pt-BR" ? loadAsset(`${base}/vendor/axe/pt_BR.json`) : Promise.resolve(null),
  ]);
  if (options.signal?.aborted) throw new AnalysisError("aborted", "Analysis cancelled.");

  const runId = randomToken(12);
  const nonce = randomToken(18);
  const rulesOff = disabledRules(input.mode);
  const srcdoc = buildSandboxDocument(sanitized, {
    nonce,
    axeSource,
    config: {
      runId,
      parentOrigin: window.location.origin,
      disabledRules: rulesOff,
      locale: localeText ? JSON.parse(localeText) : null,
    },
  });

  const iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("referrerpolicy", "no-referrer");
  iframe.setAttribute("aria-hidden", "true");
  iframe.tabIndex = -1;
  iframe.title = "Plainfix analysis sandbox";
  iframe.dataset.plainfixSandbox = "";
  // Rendered at a real size (contrast needs layout) but off screen.
  Object.assign(iframe.style, {
    position: "fixed",
    top: "0",
    left: `-${SANDBOX_VIEWPORT.width + 100}px`,
    width: `${SANDBOX_VIEWPORT.width}px`,
    height: `${SANDBOX_VIEWPORT.height}px`,
    border: "0",
    pointerEvents: "none",
  });

  const message = await new Promise<ReturnType<typeof parseSandboxMessage>>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new AnalysisError("timeout", "The analysis took too long and was stopped."));
    }, options.timeoutMs ?? ANALYSIS_TIMEOUT_MS);

    const onAbort = () => {
      cleanup();
      reject(new AnalysisError("aborted", "Analysis cancelled."));
    };

    const onMessage = (event: MessageEvent) => {
      // Only our own iframe, identified by its window object (its origin is "null").
      if (event.source !== iframe.contentWindow) return;
      const parsed = parseSandboxMessage(event.data, runId);
      if (!parsed) return;
      cleanup();
      resolve(parsed);
    };

    function cleanup() {
      window.clearTimeout(timeout);
      window.removeEventListener("message", onMessage);
      options.signal?.removeEventListener("abort", onAbort);
      iframe.remove();
    }

    window.addEventListener("message", onMessage);
    options.signal?.addEventListener("abort", onAbort, { once: true });
    iframe.srcdoc = srcdoc;
    document.body.appendChild(iframe);
  });

  if (!message || message.type === "error") {
    throw new AnalysisError("engine", message?.message ?? "The analysis engine failed.");
  }

  return {
    mode: input.mode,
    violations: message.violations,
    needsReview: message.incomplete,
    passedRuleCount: message.passCount,
    notEvaluated: notEvaluatedRules(input.mode, sanitized.hadMetaRefresh),
    removed: sanitized.removed,
    externalResources: mergeResources(sanitized.externalResources, message.blocked),
    engineVersion: message.engineVersion,
    durationMs: Math.round(performance.now() - started),
  };
}
