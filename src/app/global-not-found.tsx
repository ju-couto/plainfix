import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found · Plainfix",
};

// Unmatched URLs. Bilingual because there is no route to tell the language.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-bg text-text">
        <main className="mx-auto max-w-xl px-6 py-16">
          <h1 className="text-2xl font-semibold">Page not found</h1>
          <p className="mt-3">
            <Link href="/">Go to Plainfix</Link>
          </p>
          <p className="mt-8" lang="pt-BR">
            Página não encontrada. <Link href="/pt">Ir para o Plainfix em português</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
