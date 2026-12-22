"use client";

import { useEffect, useRef, useState } from "react";
import { examples } from "@/examples";
import { useLocale } from "@/i18n/locale-context";
import { MAX_INPUT_BYTES, byteLength } from "@/lib/analysis/limits";
import { AnalysisError, runAnalysis } from "@/lib/analysis/run-analysis";
import type { AnalysisMode, AnalysisResult } from "@/lib/analysis/types";
import { compareResults } from "@/lib/summary/compare";
import { locateElement } from "@/lib/summary/locate";
import { totalElements } from "@/lib/summary/priority";
import { ComparisonView } from "./comparison";
import { Results } from "./results";

type Status =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done" }
  | { kind: "error"; message: string };

/**
 * The working loop: paste or load code → analyse → read and edit → check again.
 *
 * The first result of a piece of code is kept as the baseline. Each later run
 * is compared with it, so the person sees what their edits resolved, what is
 * still there and what is new. Loading an example or changing the mode starts
 * a new baseline; so does the explicit "new starting point" button.
 */
export function Analyzer() {
  const { t, locale } = useLocale();
  const [html, setHtml] = useState("");
  const [css, setCss] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("fragment");
  const [exampleId, setExampleId] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [baseline, setBaseline] = useState<AnalysisResult | null>(null);
  const [latest, setLatest] = useState<AnalysisResult | null>(null);
  const [focusTarget, setFocusTarget] = useState<"results" | "comparison" | null>(null);

  const controller = useRef<AbortController | null>(null);
  const htmlField = useRef<HTMLTextAreaElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);

  const size = byteLength(html) + byteLength(css);
  const tooLarge = size > MAX_INPUT_BYTES;
  const comparison = baseline && latest && baseline !== latest ? compareResults(baseline, latest) : null;

  // After an analysis, move focus to the new content so keyboard and screen
  // reader users land on it instead of staying on the button.
  useEffect(() => {
    if (focusTarget === "comparison") comparisonHeading.current?.focus();
    if (focusTarget === "results") resultsHeading.current?.focus();
  }, [focusTarget, latest]);

  function resetResults() {
    controller.current?.abort();
    setBaseline(null);
    setLatest(null);
    setStatus({ kind: "idle" });
  }

  function loadExample(id: string) {
    setExampleId(id);
    const example = examples.find((e) => e.id === id);
    if (!example) return;
    setHtml(example.html);
    setCss(example.css);
    setMode(example.mode);
    resetResults();
  }

  function changeMode(next: AnalysisMode) {
    setMode(next);
    resetResults();
  }

  async function analyse() {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setStatus({ kind: "running" });
    setFocusTarget(null);
    try {
      const result = await runAnalysis({ html, css, mode }, { signal: current.signal });
      setLatest(result);
      if (!baseline) setBaseline(result);
      setStatus({ kind: "done" });
      setFocusTarget(baseline ? "comparison" : "results");
    } catch (err) {
      if (err instanceof AnalysisError && err.code === "aborted") return;
      const message =
        err instanceof AnalysisError && err.code === "timeout"
          ? t.status.timeout
          : err instanceof AnalysisError && err.code === "too-large"
            ? t.status.tooLarge
            : t.status.failed(err instanceof Error ? err.message : String(err));
      setStatus({ kind: "error", message });
    }
  }

  function cancel() {
    controller.current?.abort();
    setStatus({ kind: "idle" });
  }

  function locate(elementHtml: string): boolean {
    const field = htmlField.current;
    const range = locateElement(html, elementHtml);
    if (!field || !range) return false;
    field.focus();
    field.setSelectionRange(range.start, range.end);
    return true;
  }

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="input-heading">
        <h2 id="input-heading" className="mb-4 text-xl font-semibold">
          {t.input.heading}
        </h2>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void analyse();
          }}
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="example">{t.input.example}</label>
            <select
              id="example"
              value={exampleId}
              onChange={(e) => loadExample(e.target.value)}
              className="border p-2"
            >
              <option value="">{t.input.exampleNone}</option>
              {examples.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.origin === "fictional" ? t.input.examplePrefix : t.input.studyPrefix}
                  {e.title[locale]}
                </option>
              ))}
            </select>
            {exampleId && (
              <p className="text-sm text-neutral-700" data-testid="example-summary">
                {examples.find((e) => e.id === exampleId)?.summary[locale]}
              </p>
            )}
          </div>

          <fieldset aria-describedby="mode-hint">
            <legend className="mb-1">{t.input.modeLegend}</legend>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" checked={mode === "fragment"} onChange={() => changeMode("fragment")} />
                {t.input.modeFragment}
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" checked={mode === "page"} onChange={() => changeMode("page")} />
                {t.input.modePage}
              </label>
            </div>
            <p id="mode-hint" className="mt-1 text-sm text-neutral-700">
              {t.input.modeHint}
            </p>
          </fieldset>

          <div className="flex flex-col gap-1">
            <label htmlFor="html">{t.input.html}</label>
            <textarea
              id="html"
              ref={htmlField}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              rows={14}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="border p-2 font-mono text-sm"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="css">{t.input.css}</label>
            <textarea
              id="css"
              value={css}
              onChange={(e) => setCss(e.target.value)}
              rows={6}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="border p-2 font-mono text-sm"
            />
          </div>

          <p id="size" className={tooLarge ? "font-semibold" : "text-sm text-neutral-700"}>
            {t.input.size(size, MAX_INPUT_BYTES)}
            {tooLarge ? ` — ${t.input.tooLarge}` : ""}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={status.kind === "running" || tooLarge || html.trim() === ""}
              aria-describedby="size"
              className="border px-4 py-2 font-semibold"
            >
              {baseline ? t.input.recheck : t.input.analyse}
            </button>
            {status.kind === "running" && (
              <button type="button" onClick={cancel} className="border px-4 py-2">
                {t.input.cancel}
              </button>
            )}
            {comparison && (
              <button
                type="button"
                onClick={() => {
                  setBaseline(latest);
                  setFocusTarget("results");
                }}
                className="border px-4 py-2"
              >
                {t.input.newBaseline}
              </button>
            )}
          </div>
        </form>
      </section>

      <div role="status" aria-live="polite" data-testid="status">
        {status.kind === "running" && <p>{t.status.running}</p>}
        {status.kind === "error" && <p>{status.message}</p>}
        {status.kind === "done" && latest && (
          <p className="sr-only">{t.status.done(latest.violations.length, totalElements(latest.violations))}</p>
        )}
      </div>

      {comparison && <ComparisonView comparison={comparison} headingRef={comparisonHeading} />}
      {latest && <Results result={latest} onLocate={locate} headingRef={resultsHeading} />}
    </div>
  );
}
