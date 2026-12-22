"use client";

import { LocaleProvider, useLocale } from "@/i18n/locale-context";
import { Analyzer } from "./analyzer";
import { LanguageSwitcher } from "./language-switcher";

function HomeContent() {
  const { t } = useLocale();
  return (
    <>
      <header className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-4 px-6 pt-6">
        <p className="text-2xl font-semibold">Plainfix</p>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto w-full max-w-3xl px-6 pb-16">
        <h1 className="mt-6 text-3xl font-semibold">{t.tagline}</h1>
        <p className="mt-3">{t.limitsNotice}</p>
        <p className="mt-2 mb-10">{t.scriptsNotice}</p>
        <Analyzer />
      </main>
    </>
  );
}

export function Home() {
  return (
    <LocaleProvider>
      <HomeContent />
    </LocaleProvider>
  );
}
