import type { Locale } from "@/i18n/locales";
import type { RuleResult } from "./types";
import { loadAsset } from "./run-analysis";

/**
 * Translated rule names and descriptions, taken from axe-core's own locale
 * files. Only the plain "rules" strings are used: they are text, not
 * templates, so nothing is evaluated.
 */
export type RuleTexts = Record<string, { description?: string; help?: string }>;

const LOCALE_FILES: Partial<Record<Locale, string>> = { "pt-BR": "pt_BR.json" };

export async function loadRuleTexts(locale: Locale, basePath = ""): Promise<RuleTexts | null> {
  const file = LOCALE_FILES[locale];
  if (!file) return null;
  const parsed: unknown = JSON.parse(await loadAsset(`${basePath}/vendor/axe/${file}`));
  if (typeof parsed !== "object" || parsed === null || !("rules" in parsed)) return null;
  const rules = (parsed as { rules: unknown }).rules;
  if (typeof rules !== "object" || rules === null) return null;

  const texts: RuleTexts = {};
  for (const [id, value] of Object.entries(rules)) {
    if (typeof value !== "object" || value === null) continue;
    const { description, help } = value as Record<string, unknown>;
    texts[id] = {
      description: typeof description === "string" ? description : undefined,
      help: typeof help === "string" ? help : undefined,
    };
  }
  return texts;
}

/** The rule's name and description in the interface language, falling back to axe-core's English. */
export function translateRule<T extends Pick<RuleResult, "id" | "help" | "description">>(
  rule: T,
  texts: RuleTexts | null,
): T {
  const t = texts?.[rule.id];
  if (!t) return rule;
  return { ...rule, help: t.help ?? rule.help, description: t.description ?? rule.description };
}
