import type { AnalysisMode } from "./analysis/types";

/**
 * Carries the code across a language switch, which is a full page load.
 * It stays in this browser tab (sessionStorage), is read once and deleted
 * right away. Nothing is ever sent anywhere.
 */
const KEY = "plainfix:handoff";

export interface Handoff {
  html: string;
  css: string;
  mode: AnalysisMode;
  exampleId: string;
}

export function saveHandoff(handoff: Handoff): void {
  try {
    if (handoff.html || handoff.css) sessionStorage.setItem(KEY, JSON.stringify(handoff));
  } catch {
    // Storage can be disabled; switching language then simply starts empty.
  }
}

export function takeHandoff(): Handoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const { html, css, mode, exampleId } = data as Record<string, unknown>;
    if (typeof html !== "string" || typeof css !== "string") return null;
    return {
      html,
      css,
      mode: mode === "page" ? "page" : "fragment",
      exampleId: typeof exampleId === "string" ? exampleId : "",
    };
  } catch {
    return null;
  }
}
