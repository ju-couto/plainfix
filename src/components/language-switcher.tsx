"use client";

import { useLocale } from "@/i18n/locale-context";
import { LOCALES, type Locale } from "@/i18n/locales";
import { messages } from "@/i18n/messages";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language">{t.language}</label>
      <select
        id="language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="border p-1"
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {messages[l].languageName}
          </option>
        ))}
      </select>
    </div>
  );
}
