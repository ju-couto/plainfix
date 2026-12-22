import type { Locale } from "@/i18n/locales";
import { en } from "./en";
import { ptBR } from "./pt-BR";
import type { Explanation } from "./types";

export type { Explanation } from "./types";

const sets: Record<Locale, Record<string, Explanation>> = { en, "pt-BR": ptBR };

/** The fixed explanation for a rule, or undefined to fall back to axe-core's text. */
export function getExplanation(ruleId: string, locale: Locale): Explanation | undefined {
  return sets[locale][ruleId];
}

export const explainedRuleIds = Object.keys(en);
