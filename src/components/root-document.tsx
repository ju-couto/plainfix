import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";
import "../app/globals.css";

/**
 * Each language has its own root layout so the static HTML already carries the
 * right <html lang> before any JavaScript runs (screen readers pick the voice
 * from it).
 */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale}>
      <body className="min-h-dvh bg-bg text-text antialiased">{children}</body>
    </html>
  );
}
