"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./locales";
import { messages, type Messages } from "./messages";

interface LocaleState {
  locale: Locale;
  t: Messages;
}

const LocaleContext = createContext<LocaleState | null>(null);

/**
 * The language comes from the URL (/ is English, /pt is Portuguese), so each
 * page is rendered in its language at build time and <html lang> is right
 * before any JavaScript runs.
 */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={{ locale, t: messages[locale] }}>{children}</LocaleContext>;
}

export function useLocale(): LocaleState {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
