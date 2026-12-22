"use client";

import { useRef } from "react";
import { LocaleProvider, useLocale } from "@/i18n/locale-context";
import type { Locale } from "@/i18n/locales";
import { Analyzer } from "./analyzer";
import { InfoIcon } from "./icons";
import { LanguageSwitcher } from "./language-switcher";

function HomeContent() {
  const { t } = useLocale();
  const saveBeforeSwitch = useRef<(() => void) | null>(null);

  return (
    <>
      <a href="#analysis" className="skip-link no-print">
        {t.skipLink}
      </a>
      <header className="no-print border-b border-border">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <p className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="7" fill="currentColor" />
              <path
                d="M8.5 16.5l5 5 10-11"
                fill="none"
                stroke="var(--bg)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Plainfix
          </p>
          <LanguageSwitcher onBeforeSwitch={() => saveBeforeSwitch.current?.()} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6">
        <div className="no-print max-w-3xl pt-8 pb-6 sm:pt-10">
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{t.tagline}</h1>
          <div className="mt-4 flex gap-3 text-muted">
            <InfoIcon className="mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
              <p>{t.limitsNotice}</p>
              <p>{t.scriptsNotice}</p>
            </div>
          </div>
        </div>
        <Analyzer registerSaveBeforeSwitch={(save) => (saveBeforeSwitch.current = save)} />
      </main>
    </>
  );
}

export function Home({ locale }: { locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
      <HomeContent />
    </LocaleProvider>
  );
}
