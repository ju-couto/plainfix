"use client";

import { useRef, useState } from "react";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import type { AnalysisResult } from "@/lib/analysis/types";
import { buildMarkdownReport } from "@/lib/report/markdown";
import type { Comparison } from "@/lib/summary/compare";
import { CopyIcon, PrintIcon } from "./icons";

/**
 * Copy as Markdown and print. Both run entirely in the browser: no login,
 * no link stored anywhere. The copied text and the printout both carry the
 * limits notice.
 */
export function ReportActions({ result, comparison }: { result: AnalysisResult; comparison: Comparison | null }) {
  const { t, locale } = useLocale();
  const ruleTexts = useRuleTexts();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [fallbackText, setFallbackText] = useState("");
  const fallbackField = useRef<HTMLTextAreaElement>(null);

  function markdown() {
    const date = new Date().toLocaleDateString(locale, { dateStyle: "long" });
    return buildMarkdownReport({ result, comparison, locale, date, ruleTexts });
  }

  async function copy() {
    const text = markdown();
    try {
      await navigator.clipboard.writeText(text);
      setFallbackText("");
      setCopyState("copied");
    } catch {
      // Clipboard can be blocked (permissions, insecure context): show the
      // text selected so the person can copy it by hand.
      setFallbackText(text);
      setCopyState("failed");
      requestAnimationFrame(() => fallbackField.current?.select());
    }
  }

  return (
    <section aria-labelledby="share-heading" className="no-print -mb-6 flex flex-col gap-2" data-testid="report-actions">
      <h2 id="share-heading" className="sr-only">
        {t.report.actions}
      </h2>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-secondary btn-small" onClick={() => void copy()}>
          <CopyIcon />
          {t.report.copy}
        </button>
        <button type="button" className="btn-secondary btn-small" onClick={() => window.print()}>
          <PrintIcon />
          {t.report.print}
        </button>
      </div>
      <p role="status" className="min-h-5 text-sm text-muted" data-testid="copy-status">
        {copyState === "copied" ? t.report.copied : copyState === "failed" ? t.report.copyFailed : ""}
      </p>
      {fallbackText && (
        <div className="flex flex-col gap-1">
          <label htmlFor="markdown-fallback" className="text-sm font-semibold">
            {t.report.copyFallbackLabel}
          </label>
          <textarea
            id="markdown-fallback"
            ref={fallbackField}
            readOnly
            value={fallbackText}
            rows={10}
            className="field font-mono text-sm"
          />
        </div>
      )}
    </section>
  );
}
