import type { AnalysisMode } from "./analysis/types";

/**
 * Carries the work across a language switch, which is a full page load.
 * It stays in this browser tab (sessionStorage), is read once and deleted
 * right away. Nothing is ever sent anywhere. Results are not stored: the new
 * page analyses the code again, which takes well under a second.
 */
const KEY = "plainfix:handoff";

export interface CodeInput {
  html: string;
  css: string;
  mode: AnalysisMode;
}

export interface Handoff {
  input: CodeInput;
  exampleId: string;
  /** Whether the code had been analysed, so the new page analyses it again. */
  analysed: boolean;
  /** The code of the first analysis, when there was a before and after to keep. */
  baseline: CodeInput | null;
}

export function saveHandoff(handoff: Handoff): void {
  try {
    if (handoff.input.html || handoff.input.css) sessionStorage.setItem(KEY, JSON.stringify(handoff));
  } catch {
    // Storage can be disabled; switching language then simply starts empty.
  }
}

function parseInput(value: unknown): CodeInput | null {
  if (!value || typeof value !== "object") return null;
  const { html, css, mode } = value as Record<string, unknown>;
  if (typeof html !== "string" || typeof css !== "string") return null;
  return { html, css, mode: mode === "page" ? "page" : "fragment" };
}

export function takeHandoff(): Handoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const record = data as Record<string, unknown>;
    const input = parseInput(record.input);
    if (!input) return null;
    return {
      input,
      exampleId: typeof record.exampleId === "string" ? record.exampleId : "",
      analysed: record.analysed === true,
      baseline: parseInput(record.baseline),
    };
  } catch {
    return null;
  }
}
