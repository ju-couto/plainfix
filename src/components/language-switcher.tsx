"use client";

import { useLocale } from "@/i18n/locale-context";
import { LOCALES } from "@/i18n/locales";
import { LOCALE_PATHS } from "@/i18n/metadata";

/**
 * A plain link to the same page in the other language. Before leaving, the
 * analyzer stores the code in this tab so it is still there after the switch.
 */
export function LanguageSwitcher({ onBeforeSwitch }: { onBeforeSwitch?: () => void }) {
  const { locale, t } = useLocale();
  const other = LOCALES.find((l) => l !== locale) ?? locale;
  return (
    <a
      href={LOCALE_PATHS[other]}
      hrefLang={t.switchLanguage.lang}
      lang={t.switchLanguage.lang}
      aria-label={t.switchLanguage.description}
      onClick={() => onBeforeSwitch?.()}
      className="inline-flex min-h-11 items-center"
    >
      {t.switchLanguage.label}
    </a>
  );
}
