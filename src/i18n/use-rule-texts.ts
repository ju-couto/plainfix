"use client";

import { useEffect, useState } from "react";
import { loadRuleTexts, type RuleTexts } from "@/lib/analysis/axe-locale";
import { useLocale } from "./locale-context";

/** axe-core's rule names and descriptions for the current language (null means English). */
export function useRuleTexts(): RuleTexts | null {
  const { locale } = useLocale();
  const [texts, setTexts] = useState<{ locale: string; texts: RuleTexts | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadRuleTexts(locale)
      .then((loaded) => {
        if (!cancelled) setTexts({ locale, texts: loaded });
      })
      .catch(() => {
        if (!cancelled) setTexts({ locale, texts: null });
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return texts?.locale === locale ? texts.texts : null;
}
