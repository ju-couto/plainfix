"use client";

import { useRef, useState } from "react";
import { examples } from "@/examples";
import { MAX_INPUT_BYTES, byteLength } from "@/lib/analysis/limits";
import { AnalysisError, runAnalysis } from "@/lib/analysis/run-analysis";
import type { AnalysisMode, AnalysisResult, RuleResult } from "@/lib/analysis/types";

// Stage 2 working screen: paste or load code, run axe-core in the sandbox and
// list the raw outcome. The prioritised summary and final design come later.

type Status =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; result: AnalysisResult }
  | { kind: "error"; message: string };

export function Analyzer() {
  const [html, setHtml] = useState("");
  const [css, setCss] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("fragment");
  const [exampleId, setExampleId] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const controller = useRef<AbortController | null>(null);

  const size = byteLength(html) + byteLength(css);
  const tooLarge = size > MAX_INPUT_BYTES;

  function loadExample(id: string) {
    setExampleId(id);
    const example = examples.find((e) => e.id === id);
    if (!example) return;
    setHtml(example.html);
    setCss(example.css);
    setMode(example.mode);
    setStatus({ kind: "idle" });
  }

  async function analyse() {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setStatus({ kind: "running" });
    try {
      const result = await runAnalysis({ html, css, mode }, { signal: current.signal });
      setStatus({ kind: "done", result });
    } catch (err) {
      if (err instanceof AnalysisError && err.code === "aborted") return;
      setStatus({ kind: "error", message: err instanceof Error ? err.message : String(err) });
    }
  }

  function cancel() {
    controller.current?.abort();
    setStatus({ kind: "idle" });
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void analyse();
        }}
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="example">Load an example</label>
          <select
            id="example"
            value={exampleId}
            onChange={(e) => loadExample(e.target.value)}
            className="border p-2"
          >
            <option value="">Choose an example…</option>
            {examples.map((e) => (
              <option key={e.id} value={e.id}>
                {e.origin === "fictional" ? "Example: " : ""}
                {e.title.en}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="flex gap-6">
          <legend className="mb-1">What did you paste?</legend>
          <label className="flex items-center gap-2">
            <input type="radio" name="mode" checked={mode === "fragment"} onChange={() => setMode("fragment")} />
            A piece of a page
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="mode" checked={mode === "page"} onChange={() => setMode("page")} />
            A complete page
          </label>
        </fieldset>

        <div className="flex flex-col gap-1">
          <label htmlFor="html">HTML</label>
          <textarea
            id="html"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            rows={12}
            spellCheck={false}
            className="border p-2 font-mono text-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="css">CSS (optional)</label>
          <textarea
            id="css"
            value={css}
            onChange={(e) => setCss(e.target.value)}
            rows={6}
            spellCheck={false}
            className="border p-2 font-mono text-sm"
          />
        </div>

        <p id="size" className={tooLarge ? "font-semibold" : undefined}>
          {size.toLocaleString("en")} of {MAX_INPUT_BYTES.toLocaleString("en")} bytes
          {tooLarge ? " — too large to analyse" : ""}
        </p>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={status.kind === "running" || tooLarge || html.trim() === ""}
            aria-describedby="size"
            className="border px-4 py-2"
          >
            Analyse
          </button>
          {status.kind === "running" && (
            <button type="button" onClick={cancel} className="border px-4 py-2">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div role="status" aria-live="polite">
        {status.kind === "running" && <p>Analysing…</p>}
        {status.kind === "error" && <p>Analysis failed: {status.message}</p>}
        {status.kind === "done" && (
          <p>
            Done: {status.result.violations.length} violations, {status.result.needsReview.length} items need review.
          </p>
        )}
      </div>

      {status.kind === "done" && <RawResult result={status.result} />}
    </div>
  );
}

function RuleList({ title, rules, testId }: { title: string; rules: RuleResult[]; testId: string }) {
  return (
    <section aria-labelledby={`${testId}-title`} data-testid={testId}>
      <h2 id={`${testId}-title`} className="text-lg font-semibold">
        {title} ({rules.length})
      </h2>
      <ul className="list-disc pl-6">
        {rules.map((r) => (
          <li key={r.id} data-rule-id={r.id}>
            <code>{r.id}</code> — {r.impact ?? "no impact"} — {r.nodeCount} element(s) — {r.help}
          </li>
        ))}
      </ul>
    </section>
  );
}

function RawResult({ result }: { result: AnalysisResult }) {
  return (
    <div className="flex flex-col gap-6">
      <p>
        axe-core {result.engineVersion} · {result.durationMs} ms · {result.passedRuleCount} rules passed
      </p>
      <RuleList title="Violations" rules={result.violations} testId="violations" />
      <RuleList title="Needs manual review" rules={result.needsReview} testId="needs-review" />

      <section aria-labelledby="not-evaluated-title" data-testid="not-evaluated">
        <h2 id="not-evaluated-title" className="text-lg font-semibold">
          Not evaluated ({result.notEvaluated.length})
        </h2>
        <ul className="list-disc pl-6">
          {result.notEvaluated.map((n) => (
            <li key={n.ruleId}>
              <code>{n.ruleId}</code> — {n.reason}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="external-title" data-testid="external">
        <h2 id="external-title" className="text-lg font-semibold">
          External resources not loaded ({result.externalResources.length})
        </h2>
        <ul className="list-disc pl-6">
          {result.externalResources.map((r) => (
            <li key={`${r.kind}-${r.url}`}>
              {r.kind}: <code className="break-all">{r.url}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="removed-title" data-testid="removed">
        <h2 id="removed-title" className="text-lg font-semibold">
          Removed before analysis ({result.removed.length})
        </h2>
        <ul className="list-disc pl-6">
          {result.removed.map((r) => (
            <li key={r.kind}>
              {r.kind}: {r.count}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
