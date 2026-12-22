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
import { saveHandoff, takeHandoff } from "@/lib/handoff";
import { ComparisonView } from "./comparison";
import { AlertIcon } from "./icons";
import { ReportActions } from "./report-actions";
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
export function Analyzer({
  registerSaveBeforeSwitch,
}: {
  /** Lets the language link keep the code across the page load. */
  registerSaveBeforeSwitch?: (save: () => void) => void;
}) {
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

  // Code carried over from the other language, if the person just switched.
  useEffect(() => {
    const handoff = takeHandoff();
    if (!handoff) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore after a full page load */
    setHtml(handoff.html);
    setCss(handoff.css);
    setMode(handoff.mode);
    setExampleId(handoff.exampleId);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    registerSaveBeforeSwitch?.(() => saveHandoff({ html, css, mode, exampleId }));
  }, [registerSaveBeforeSwitch, html, css, mode, exampleId]);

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

  const busy = status.kind === "running";

  return (
    <div
      id="analysis"
      tabIndex={-1}
      className="grid items-start gap-x-10 gap-y-10 outline-none lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <section aria-labelledby="input-heading" className="no-print lg:sticky lg:top-4">
        <h2 id="input-heading" className="mb-4 text-xl font-semibold">
          {t.input.heading}
        </h2>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void analyse();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="example" className="font-semibold">
              {t.input.example}
            </label>
            <select id="example" value={exampleId} onChange={(e) => loadExample(e.target.value)} className="field min-h-11">
              <option value="">{t.input.exampleNone}</option>
              {examples.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.origin === "fictional" ? t.input.examplePrefix : t.input.studyPrefix}
                  {e.title[locale]}
                </option>
              ))}
            </select>
            {exampleId && (
              <p className="text-sm text-muted" data-testid="example-summary">
                {examples.find((e) => e.id === exampleId)?.summary[locale]}
              </p>
            )}
          </div>

          <fieldset aria-describedby="mode-hint">
            <legend className="mb-1.5 font-semibold">{t.input.modeLegend}</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="mode"
                  className="size-4"
                  checked={mode === "fragment"}
                  onChange={() => changeMode("fragment")}
                />
                {t.input.modeFragment}
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="mode"
                  className="size-4"
                  checked={mode === "page"}
                  onChange={() => changeMode("page")}
                />
                {t.input.modePage}
              </label>
            </div>
            <p id="mode-hint" className="text-sm text-muted">
              {t.input.modeHint}
            </p>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="html" className="font-semibold">
              {t.input.html}
            </label>
            <textarea
              id="html"
              ref={htmlField}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              rows={14}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="field min-h-48 resize-y font-mono text-sm leading-relaxed"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="css" className="font-semibold">
              {t.input.css}
            </label>
            <textarea
              id="css"
              value={css}
              onChange={(e) => setCss(e.target.value)}
              rows={5}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="field resize-y font-mono text-sm leading-relaxed"
            />
          </div>

          <div className="flex flex-col gap-3">
            <p id="size" className={tooLarge ? "flex items-center gap-2 font-semibold text-bad" : "text-sm text-muted"}>
              {tooLarge && <AlertIcon className="shrink-0" />}
              <span>
                {t.input.size(size, MAX_INPUT_BYTES)}
                {tooLarge ? ` — ${t.input.tooLarge}` : ""}
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={busy || tooLarge || html.trim() === ""}
                aria-describedby="size"
                className="btn-primary"
              >
                {baseline ? t.input.recheck : t.input.analyse}
              </button>
              {busy && (
                <button type="button" onClick={cancel} className="btn-secondary">
                  {t.input.cancel}
                </button>
              )}
              {comparison && !busy && (
                <button
                  type="button"
                  onClick={() => {
                    setBaseline(latest);
                    setFocusTarget("results");
                  }}
                  className="btn-secondary"
                >
                  {t.input.newBaseline}
                </button>
              )}
            </div>
          </div>
        </form>
      </section>

      <div className="results-panel flex min-w-0 flex-col gap-10">
        <div role="status" aria-live="polite" data-testid="status" className="empty:hidden">
          {busy && (
            <p className="flex items-center gap-3 text-muted">
              <span className="spinner" aria-hidden="true" />
              {t.status.running}
            </p>
          )}
          {status.kind === "error" && (
            <p className="flex items-start gap-2 font-semibold text-bad">
              <AlertIcon className="mt-0.5 shrink-0" />
              <span>{status.message}</span>
            </p>
          )}
          {status.kind === "done" && latest && (
            <p className="sr-only">{t.status.done(latest.violations.length, totalElements(latest.violations))}</p>
          )}
        </div>

        {!latest && !busy && <EmptyState />}

        {latest && (
          <div className={busy ? "flex flex-col gap-10 opacity-50 transition-opacity" : "flex flex-col gap-10"}>
            <PrintHeader />
            <ReportActions result={latest} comparison={comparison} />
            {comparison && <ComparisonView comparison={comparison} headingRef={comparisonHeading} />}
            <Results result={latest} onLocate={locate} headingRef={resultsHeading} />
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  const { t } = useLocale();
  return (
    <section aria-labelledby="empty-heading" className="border-t border-border pt-6" data-testid="empty-state">
      <h2 id="empty-heading" className="text-xl font-semibold">
        {t.empty.heading}
      </h2>
      <ol className="mt-4 flex flex-col gap-3">
        {t.empty.steps.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border border-control text-sm font-semibold tabular-nums"
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Only on paper: what this is and when it was made. */
function PrintHeader() {
  const { t, locale } = useLocale();
  return (
    <div className="print-only">
      <p className="text-xl font-semibold">{t.report.title}</p>
      <p>{t.report.generated(new Date().toLocaleDateString(locale, { dateStyle: "long" }))}</p>
    </div>
  );
}
