/**
 * Decides whether a new analysis is a re-check of the same code or a
 * different piece of code altogether.
 *
 * The before/after only makes sense for the same code being fixed. If the
 * person loads an example, analyses it and then pastes their own component,
 * comparing the two would report every problem in their code as "new". So
 * before comparing, Plainfix checks how much of the first version survives.
 *
 * The measure is deliberately simple and explainable: the share of the first
 * version's non-empty lines (whitespace-trimmed) that still appear in the new
 * version. Fixing problems changes a few lines; replacing the code changes
 * almost all of them. Runs in a few milliseconds on the 100 KB maximum.
 */

export const SAME_CODE_THRESHOLD = 0.5;

function lines(code: string): string[] {
  return code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** Share (0–1) of the first version's lines that are still in the second. */
export function sharedLineRatio(first: string, second: string): number {
  const before = lines(first);
  if (before.length === 0) return lines(second).length === 0 ? 1 : 0;
  const after = new Set(lines(second));
  let kept = 0;
  for (const line of before) if (after.has(line)) kept++;
  return kept / before.length;
}

/**
 * Same code if at least half of the first version's lines are still there.
 * A one-line snippet that was edited counts as the same code too, because
 * with so few lines the ratio says nothing.
 */
export function isSameCode(first: string, second: string): boolean {
  if (first === second) return true;
  if (lines(first).length <= 2) return true;
  return sharedLineRatio(first, second) >= SAME_CODE_THRESHOLD;
}

/** Whether pasted code looks like a complete document rather than a piece of a page. */
export function looksLikeCompletePage(html: string): boolean {
  return /<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>]/i.test(html);
}
