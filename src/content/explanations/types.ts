/**
 * A fixed, human-written explanation for one axe-core rule.
 *
 * Layer 1 (title, who, impact) is for anyone: no technical terms.
 * Layer 2 (fix, example) is for whoever edits the code.
 *
 * Rules without an entry fall back to axe-core's own description and its
 * documentation link.
 */
export interface Explanation {
  /** Short plain-language name of the problem. */
  title: string;
  /** Who is affected. */
  who: string;
  /** What happens to them. */
  impact: string;
  /** How to fix it, one step per item. Code may appear in `backticks`. */
  fix: string[];
  example?: { before: string; after: string };
}

export type ExplanationSet = Record<string, Explanation>;
