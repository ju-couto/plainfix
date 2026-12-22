import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plainfix",
  description: "Understand, fix and re-check accessibility issues in your HTML and CSS.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
