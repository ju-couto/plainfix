"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { examples } from "@/examples";
import { useLocale } from "@/i18n/locale-context";
import { MAX_INPUT_BYTES, byteLength } from "@/lib/analysis/limits";
import { AnalysisError, runAnalysis } from "@/lib/analysis/run-analysis";
import type { AnalysisMode, AnalysisResult } from "@/lib/analysis/types";
import { saveHandoff, takeHandoff, type CodeInput } from "@/lib/handoff";
import { compareResults } from "@/lib/summary/compare";
import { locateElement } from "@/lib/summary/locate";
import { totalElements } from "@/lib/summary/priority";
import { isSameCode, looksLikeCompletePage } from "@/lib/summary/same-code";
import { ComparisonView } from "./comparison";
import { AlertIcon, InfoIcon } from "./icons";
import { Results, type LocateOrigin } from "./results";

type Status =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done" }
  | { kind: "error"; message: string; detail?: string };

/** A result together with the exact code it was produced from. */
interface Run {
  result: AnalysisResult;
  input: CodeInput;
  /** When it finished, shown so the person knows what the comparison is against. */
  time: string;
}

type Notice = "new-code" | "replaced-by-example" | "restored" | null;

const sameInput = (a: CodeInput, b: CodeInput) => a.html === b.html && a.css === b.css && a.mode === b.mode;

/**
 * The working loop: paste or load code → analyse → read and edit → check again.
 *
 * The first result of a piece of code is kept as the baseline and each later
 * run is compared with it. The comparison only makes sense for the same code
 * being fixed, so a run whose code no longer resembles the baseline's
 * (isSameCode) starts a new baseline instead of reporting every problem as
 * "new". Loading an example also starts over, and can be undone.
 */
export function Analyzer({
  registerSaveBeforeSwitch,
}: {
  /** Lets the language link keep the code (and re-run the analysis) across the page load. */
  registerSaveBeforeSwitch?: (save: () => void) => void;
}) {
  const { t, locale } = useLocale();
  const [html, setHtml] = useState("");
  const [css, setCss] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("fragment");
  const [exampleId, setExampleId] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [baseline, setBaseline] = useState<Run | null>(null);
  const [latest, setLatest] = useState<Run | null>(null);
  const [focusTarget, setFocusTarget] = useState<"results" | "comparison" | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [undo, setUndo] = useState<(CodeInput & { exampleId: string }) | null>(null);
  const [returnTo, setReturnTo] = useState<LocateOrigin | null>(null);

  const controller = useRef<AbortController | null>(null);
  const htmlField = useRef<HTMLTextAreaElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);

  const busy = status.kind === "running";
  const input: CodeInput = { html, css, mode };
  const size = byteLength(html) + byteLength(css);
  const tooLarge = size > MAX_INPUT_BYTES;
  const comparison =
    baseline && latest && baseline !== latest ? compareResults(baseline.result, latest.result) : null;
  const stale = latest !== null && !sameInput(latest.input, input);

  // The select shows an example only while the field still holds (an edited version of) it.
  const loadedExample = examples.find((e) => e.id === exampleId);
  const shownExampleId = loadedExample && isSameCode(loadedExample.html, html) ? exampleId : "";

  // A gentle hint when the chosen mode does not match what the code looks like.
  const modeMismatch =
    html.trim() === ""
      ? null
      : mode === "page" && !looksLikeCompletePage(html)
        ? "piece"
        : mode === "fragment" && looksLikeCompletePage(html)
          ? "page"
          : null;

  // After an analysis, move focus to the new content so keyboard and screen
  // reader users land on it instead of staying on the button.
  useEffect(() => {
    if (focusTarget === "comparison") comparisonHeading.current?.focus();
    if (focusTarget === "results") resultsHeading.current?.focus();
  }, [focusTarget, latest]);

  // Code carried over from the other language: restore it and, if it had been
  // analysed, analyse it again (first the baseline, so the before and after
  // survives the switch). Results are fast to recompute and never stored.
  useEffect(() => {
    const handoff = takeHandoff();
    if (!handoff) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore after a full page load */
    setHtml(handoff.input.html);
    setCss(handoff.input.css);
    setMode(handoff.input.mode);
    setExampleId(handoff.exampleId);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (handoff.analysed) void reanalyseAfterSwitch(handoff.input, handoff.baseline);
    // Runs once on mount; reanalyseAfterSwitch only uses setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    registerSaveBeforeSwitch?.(() =>
      saveHandoff({
        input: { html, css, mode },
        exampleId,
        analysed: latest !== null,
        baseline: comparison && baseline ? baseline.input : null,
      }),
    );
  }, [registerSaveBeforeSwitch, html, css, mode, exampleId, latest, baseline, comparison]);

  function now() {
    return new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  }

  async function reanalyseAfterSwitch(current: CodeInput, previous: CodeInput | null) {
    const run = new AbortController();
    controller.current = run;
    setStatus({ kind: "running" });
    try {
      const first = previous ? await runAnalysis(previous, { signal: run.signal }) : null;
      const second = await runAnalysis(current, { signal: run.signal });
      const time = now();
      const latestRun = { result: second, input: current, time };
      setBaseline(first && previous ? { result: first, input: previous, time } : latestRun);
      setLatest(latestRun);
      setStatus({ kind: "done" });
    } catch (err) {
      if (err instanceof AnalysisError && err.code === "aborted") return;
      setStatus(errorStatus(err));
    }
  }

  function resetResults() {
    controller.current?.abort();
    setBaseline(null);
    setLatest(null);
    setReturnTo(null);
    setStatus({ kind: "idle" });
  }

  function loadExample(id: string) {
    if (id === "") {
      setExampleId("");
      return;
    }
    const example = examples.find((e) => e.id === id);
    if (!example) return;
    // Keep the person's own code so loading an example by mistake can be undone.
    const ownCode = html.trim() !== "" && !(loadedExample && html === loadedExample.html);
    setUndo(ownCode ? { html, css, mode, exampleId } : null);
    setNotice(ownCode ? "replaced-by-example" : null);
    setExampleId(id);
    setHtml(example.html);
    setCss(example.css);
    setMode(example.mode);
    resetResults();
  }

  function restoreCode() {
    if (!undo) return;
    setHtml(undo.html);
    setCss(undo.css);
    setMode(undo.mode);
    setExampleId(undo.exampleId);
    setUndo(null);
    setNotice("restored");
    resetResults();
    htmlField.current?.focus();
  }

  function errorStatus(err: unknown): Status {
    const detail = err instanceof Error ? err.message : String(err);
    if (err instanceof AnalysisError) {
      if (err.code === "timeout") return { kind: "error", message: t.status.timeout };
      if (err.code === "too-large") return { kind: "error", message: t.status.tooLarge };
      if (err.code === "empty") return { kind: "error", message: t.input.emptyHtml };
      if (err.code === "load-failed") return { kind: "error", message: t.status.loadFailed, detail };
      if (err.code === "engine") return { kind: "error", message: t.status.engineFailed, detail };
    }
    return { kind: "error", message: t.status.failed, detail };
  }

  async function analyse() {
    // The button stays focusable while busy or blocked (aria-disabled), so
    // the guards live here and explain themselves instead of silently failing.
    if (busy) return;
    if (html.trim() === "") {
      setStatus({ kind: "error", message: t.input.emptyHtml });
      htmlField.current?.focus();
      return;
    }
    if (tooLarge) {
      setStatus({ kind: "error", message: t.status.tooLarge });
      return;
    }
    controller.current?.abort();
    const run = new AbortController();
    controller.current = run;
    const current = { ...input };
    setStatus({ kind: "running" });
    setFocusTarget(null);
    setNotice(null);
    setReturnTo(null);
    try {
      const result = await runAnalysis(current, { signal: run.signal });
      const thisRun: Run = { result, input: current, time: now() };
      const replaced = baseline !== null && !isSameCode(baseline.input.html, current.html);
      setLatest(thisRun);
      if (!baseline || replaced) setBaseline(thisRun);
      if (replaced) setNotice("new-code");
      setStatus({ kind: "done" });
      setFocusTarget(baseline && !replaced ? "comparison" : "results");
    } catch (err) {
      if (err instanceof AnalysisError && err.code === "aborted") return;
      setStatus(errorStatus(err));
      submitButton.current?.focus();
    }
  }

  function cancel() {
    controller.current?.abort();
    setStatus({ kind: "idle" });
    submitButton.current?.focus();
  }

  function locate(elementHtml: string, origin: LocateOrigin): boolean {
    const field = htmlField.current;
    const range = locateElement(html, elementHtml);
    if (!field || !range) return false;
    field.focus();
    field.setSelectionRange(range.start, range.end);
    setReturnTo(origin);
    return true;
  }

  function backToProblem() {
    returnTo?.button.focus();
    returnTo?.button.scrollIntoView({ block: "center" });
    setReturnTo(null);
  }

  // Ctrl+Enter / ⌘+Enter analyses from either code field.
  function onCodeKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void analyse();
    }
  }

  const blocked = busy || tooLarge || html.trim() === "";
  const statusMessage =
    status.kind === "running"
      ? t.status.running
      : status.kind === "error"
        ? status.message
        : status.kind === "done" && latest
          ? t.status.done(latest.result.violations.length, totalElements(latest.result.violations))
          : notice === "restored"
            ? t.input.restored
            : notice === "replaced-by-example"
              ? t.input.replacedByExample
              : "";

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
            <select
              id="example"
              value={shownExampleId}
              onChange={(e) => loadExample(e.target.value)}
              className="field min-h-11"
            >
              <option value="">{t.input.exampleNone}</option>
              {examples.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.origin === "fictional" ? t.input.examplePrefix : t.input.studyPrefix}
                  {e.title[locale]}
                </option>
              ))}
            </select>
            {shownExampleId && loadedExample && (
              <p className="text-sm text-muted" data-testid="example-summary">
                {loadedExample.summary[locale]}
              </p>
            )}
            {undo && notice === "replaced-by-example" && (
              <p className="flex flex-wrap items-center gap-x-2 text-sm" data-testid="undo-example">
                <span className="text-muted">{t.input.replacedByExample}</span>
                <button type="button" className="btn-text" onClick={restoreCode}>
                  {t.input.restore}
                </button>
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
                  onChange={() => setMode("fragment")}
                />
                {t.input.modeFragment}
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="mode"
                  className="size-4"
                  checked={mode === "page"}
                  onChange={() => setMode("page")}
                />
                {t.input.modePage}
              </label>
            </div>
            <p id="mode-hint" className="text-sm text-muted">
              {t.input.modeHint}
            </p>
            {modeMismatch && (
              <div className="mt-2 flex flex-col items-start gap-1 text-sm" data-testid="mode-mismatch">
                <p className="flex gap-2">
                  <InfoIcon className="mt-0.5 shrink-0 text-muted" />
                  <span>{modeMismatch === "piece" ? t.input.looksLikePiece : t.input.looksLikePage}</span>
                </p>
                <button
                  type="button"
                  className="btn-text ml-7"
                  onClick={() => setMode(modeMismatch === "piece" ? "fragment" : "page")}
                >
                  {modeMismatch === "piece" ? t.input.switchToPiece : t.input.switchToPage}
                </button>
              </div>
            )}
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <label htmlFor="html" className="font-semibold">
                {t.input.html}
              </label>
              {returnTo && (
                <button type="button" className="btn-text" onClick={backToProblem} data-testid="back-to-problem">
                  {t.input.backToProblem(returnTo.rank)}
                </button>
              )}
            </div>
            <textarea
              id="html"
              ref={htmlField}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              onKeyDown={onCodeKeyDown}
              rows={12}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="field min-h-40 resize-y font-mono text-sm leading-relaxed"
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
              onKeyDown={onCodeKeyDown}
              rows={4}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="field resize-y font-mono text-sm leading-relaxed"
            />
          </div>

          {/* Pinned to the bottom of the screen while the form is taller than
              it, so the main action is always visible and its focus ring too. */}
          <div className="sticky bottom-0 z-10 -mx-2 flex flex-col gap-2 border-t border-border bg-bg px-2 pt-3 pb-3">
            <p
              id="size"
              className={tooLarge ? "flex items-center gap-2 font-semibold text-bad" : "text-sm text-muted"}
            >
              {tooLarge && <AlertIcon className="shrink-0" />}
              <span>
                {t.input.size(size, MAX_INPUT_BYTES)}
                {tooLarge ? ` — ${t.input.tooLarge}` : ""}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                ref={submitButton}
                type="submit"
                aria-disabled={blocked}
                aria-describedby="size shortcut"
                aria-keyshortcuts="Control+Enter Meta+Enter"
                className="btn-primary"
              >
                {baseline ? t.input.recheck : t.input.analyse}
              </button>
              {busy && (
                <button type="button" onClick={cancel} className="btn-secondary">
                  {t.input.cancel}
                </button>
              )}
            </div>
            <p id="shortcut" className="text-sm text-muted">
              {t.input.shortcut}
            </p>
          </div>
        </form>
      </section>

      <div className="results-panel flex min-w-0 flex-col gap-10">
        {/* Always in the accessibility tree, so the first message is announced too. */}
        <div
          role="status"
          aria-live="polite"
          data-testid="status"
          className={status.kind === "running" || status.kind === "error" ? "" : "sr-only"}
        >
          {status.kind === "running" && (
            <p className="flex items-center gap-3 text-muted">
              <span className="spinner" aria-hidden="true" />
              {statusMessage}
            </p>
          )}
          {status.kind === "error" && (
            <div className="flex flex-col gap-1">
              <p className="flex items-start gap-2 font-semibold text-bad">
                <AlertIcon className="mt-0.5 shrink-0" />
                <span>{statusMessage}</span>
              </p>
              {status.detail && (
                <details className="disclosure ml-7 text-sm">
                  <summary>{t.status.technicalDetails}</summary>
                  <p className="mt-1 font-mono break-words text-muted" lang="en">
                    {status.detail}
                  </p>
                </details>
              )}
            </div>
          )}
          {status.kind !== "running" && status.kind !== "error" && statusMessage && <p>{statusMessage}</p>}
        </div>

        {!latest && !busy && <EmptyState />}

        {latest && (
          <div className={busy ? "flex flex-col gap-10 opacity-50 transition-opacity" : "flex flex-col gap-10"}>
            <PrintHeader />
            {stale && !busy && (
              <p className="no-print flex gap-2 font-semibold" data-testid="stale">
                <InfoIcon className="mt-0.5 shrink-0" />
                <span>{t.status.stale}</span>
              </p>
            )}
            {notice === "new-code" && (
              <p className="flex gap-2" data-testid="new-code">
                <InfoIcon className="mt-0.5 shrink-0 text-muted" />
                <span>{t.status.newCode}</span>
              </p>
            )}
            {comparison && baseline && (
              <ComparisonView
                comparison={comparison}
                time={baseline.time}
                headingRef={comparisonHeading}
                onNewBaseline={() => {
                  setBaseline(latest);
                  setFocusTarget("results");
                }}
              />
            )}
            <Results
              result={latest.result}
              comparison={comparison}
              comparisonTime={comparison && baseline ? baseline.time : undefined}
              onLocate={locate}
              headingRef={resultsHeading}
            />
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
      <div className="mt-6 flex gap-3 text-muted">
        <InfoIcon className="mt-0.5 shrink-0" />
        <div className="flex flex-col gap-1">
          <p>{t.limitsNotice}</p>
          <p>{t.scriptsNotice}</p>
        </div>
      </div>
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
