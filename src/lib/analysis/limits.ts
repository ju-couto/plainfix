/** Maximum size of HTML + CSS together, in bytes (UTF-8). */
export const MAX_INPUT_BYTES = 100_000;

/** The analysis is abandoned after this long. */
export const ANALYSIS_TIMEOUT_MS = 20_000;

/**
 * Fixed viewport for the hidden render. Colour contrast and visibility depend
 * on layout, so a fixed size keeps results stable between runs and devices.
 */
export const SANDBOX_VIEWPORT = { width: 1280, height: 800 } as const;

/** Caps on what comes back from the sandbox, to keep messages small. */
export const MAX_NODES_PER_RULE = 50;
export const MAX_NODE_HTML_CHARS = 600;

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
