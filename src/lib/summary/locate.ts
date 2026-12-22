/**
 * Finds an element reported by axe-core in the code the user typed, so the
 * editor can select it.
 *
 * axe-core returns the element's HTML as the browser serialises it, which is
 * not always the user's exact text (quotes, attribute order, attributes the
 * sanitiser removed). So: try the exact opening tag first, then score every
 * tag with the same name by how many of the element's attribute values it
 * contains. Returns null when nothing matches, and the UI says so.
 */
export interface TextRange {
  start: number;
  end: number;
}

const OPENING_TAG = /^<([a-zA-Z][\w:-]*)[^>]*>/;
const ATTRIBUTE = /([^\s=/>]+)\s*=\s*"([^"]*)"/g;

function decodeEntities(value: string): string {
  return value.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function locateElement(source: string, elementHtml: string): TextRange | null {
  const opening = OPENING_TAG.exec(elementHtml.trim());
  if (!opening) return null;

  const exact = source.indexOf(opening[0]);
  if (exact !== -1 && source.indexOf(opening[0], exact + 1) === -1) {
    return { start: exact, end: exact + opening[0].length };
  }

  const tag = opening[1];
  const values = [...opening[0].matchAll(ATTRIBUTE)]
    .map((m) => decodeEntities(m[2]))
    .filter((v) => v.length >= 2);

  const candidates = [...source.matchAll(new RegExp(`<${escapeRegExp(tag)}(?=[\\s/>])[^>]*>`, "gi"))];
  if (candidates.length === 0) return null;

  let best: { index: number; length: number; score: number } | null = null;
  for (const c of candidates) {
    const text = c[0];
    const score = values.filter((v) => text.includes(v)).length;
    if (!best || score > best.score) best = { index: c.index ?? 0, length: text.length, score };
  }
  if (!best) return null;
  // Several same-named tags and no attribute to tell them apart: too ambiguous.
  if (best.score === 0 && candidates.length > 1) return null;
  return { start: best.index, end: best.index + best.length };
}
