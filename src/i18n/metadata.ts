import type { Metadata } from "next";
import type { Locale } from "./locales";
import { messages } from "./messages";

export const LOCALE_PATHS: Record<Locale, string> = { en: "/", "pt-BR": "/pt" };

export function pageMetadata(locale: Locale): Metadata {
  const t = messages[locale];
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      languages: { en: LOCALE_PATHS.en, "pt-BR": LOCALE_PATHS["pt-BR"], "x-default": LOCALE_PATHS.en },
    },
  };
}
