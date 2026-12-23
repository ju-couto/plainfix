"use client";

import { useRef, useState, type Ref } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import { translateRule } from "@/lib/analysis/axe-locale";
import type { AnalysisResult, RuleResult } from "@/lib/analysis/types";
import type { Comparison } from "@/lib/summary/compare";
import { prioritise, totalElements } from "@/lib/summary/priority";
import { CheckIcon, InfoIcon } from "./icons";
import { AffectedElements, IssueCard } from "./issue-card";
import { ReportActions } from "./report-actions";

/** Where "Find in code" was pressed, so the person can jump back after editing. */
export interface LocateOrigin {
  /** Position of the problem in the list; 0 for items that need a human check. */
  rank: number;
  button: HTMLButtonElement;
}

export type LocateFn = (elementHtml: string, origin: LocateOrigin) => boolean;

export function Results({
  result,
  comparison,
  comparisonTime,
  onLocate,
  headingRef,
}: {
  result: AnalysisResult;
  comparison: Comparison | null;
  comparisonTime?: string;
  onLocate: LocateFn;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useLocale();
  const texts = useRuleTexts();
  const ranked = prioritise(result.violations.map((r) => translateRule(r, texts)));
  const needsReview = result.needsReview.map((r) => translateRule(r, texts));
  const elements = totalElements(result.violations);
  const list = useRef<HTMLOListElement>(null);
  const [allOpen, setAllOpen] = useState(false);

  function toggleAll() {
    const next = !allOpen;
    list.current?.querySelectorAll("details").forEach((d) => (d.open = next));
    setAllOpen(next);
  }

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-10" data-testid="results">
      <div>
        <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-offset-4">
          {t.summary.heading}
        </h2>
        <p
          className={`mt-2 flex items-center gap-2 text-2xl font-semibold text-balance ${ranked.length === 0 ? "text-good" : ""}`}
          data-testid="results-count"
        >
          {ranked.length === 0 && <CheckIcon className="shrink-0" />}
          {ranked.length === 0 ? t.summary.none : t.summary.count(ranked.length, elements)}
        </p>
        <p className="mt-3 flex gap-2">
          <InfoIcon className="mt-0.5 shrink-0 text-muted" />
          <span>{t.limitsNotice}</span>
        </p>
        <p className="mt-2 text-sm text-muted">
          {t.report.mode[result.mode]} · {t.summary.engine(result.engineVersion, result.durationMs)}
        </p>
        <ReportActions result={result} comparison={comparison} comparisonTime={comparisonTime} />
      </div>

      {ranked.length > 0 && (
        <section aria-labelledby="fix-first-heading" data-testid="violations">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 id="fix-first-heading" className="text-lg font-semibold">
              {t.summary.fixFirst}
            </h3>
            <button
              type="button"
              className="btn-text no-print"
              aria-expanded={allOpen}
              onClick={toggleAll}
              data-testid="toggle-all"
            >
              {allOpen ? t.issue.collapseAll : t.issue.expandAll}
            </button>
          </div>
          <p className="mt-1 text-sm text-muted" data-testid="criterion">
            {t.summary.criterion}
          </p>
          <ol className="mt-4" ref={list}>
            {ranked.map((item) => (
              <IssueCard key={item.rule.id} item={item} onLocate={onLocate} />
            ))}
          </ol>
        </section>
      )}

      <section className="border-t border-border pt-6" aria-labelledby="review-heading" data-testid="needs-review">
        <h3 id="review-heading" className="text-lg font-semibold">
          {t.review.heading}
        </h3>
        {needsReview.length === 0 ? (
          <p className="mt-1 text-muted">{t.review.none}</p>
        ) : (
          <>
            <p className="mt-1 text-muted">{t.review.intro}</p>
            <ul className="mt-4 flex flex-col gap-5">
              {needsReview.map((r) => (
                <ReviewItem key={r.id} rule={r} onLocate={onLocate} />
              ))}
            </ul>
          </>
        )}
      </section>

      {result.notEvaluated.length > 0 && (
        <section
          className="border-t border-border pt-6"
          aria-labelledby="not-evaluated-heading"
          data-testid="not-evaluated"
        >
          <h3 id="not-evaluated-heading" className="text-lg font-semibold">
            {t.notEvaluated.heading}
          </h3>
          <p className="mt-1 text-muted">{t.notEvaluated.intro}</p>
          <dl className="mt-3 flex flex-col gap-3">
            {(["page-level-rule", "removed-for-safety"] as const).map((reason) => {
              const ids = result.notEvaluated.filter((n) => n.reason === reason).map((n) => n.ruleId);
              if (ids.length === 0) return null;
              return (
                <div key={reason}>
                  <dt>{t.notEvaluated.reasons[reason]}</dt>
                  <dd className="mt-1">
                    <ul className="flex flex-col gap-0.5 text-sm">
                      {ids.map((id) => (
                        <li key={id}>
                          {t.notEvaluated.ruleNames[id] ?? id}
                          {t.notEvaluated.ruleNames[id] && (
                            <>
                              {" "}
                              <code className="text-muted">{id}</code>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {result.externalResources.length > 0 && (
        <section className="border-t border-border pt-6" aria-labelledby="external-heading" data-testid="external">
          <h3 id="external-heading" className="text-lg font-semibold">
            {t.external.heading}
          </h3>
          <p className="mt-1 text-muted">{t.external.intro}</p>
          <ul className="mt-3 flex list-disc flex-col gap-1 pl-5">
            {result.externalResources.map((r) => (
              <li key={`${r.kind}-${r.url}`}>
                {t.external.kinds[r.kind]}: <code className="break-all">{r.url}</code>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.removed.length > 0 && (
        <section className="border-t border-border pt-6" aria-labelledby="removed-heading" data-testid="removed">
          <h3 id="removed-heading" className="text-lg font-semibold">
            {t.removed.heading}
          </h3>
          <p className="mt-1 text-muted">{t.removed.intro}</p>
          <ul className="mt-3 flex list-disc flex-col gap-1 pl-5">
            {result.removed.map((r) => (
              <li key={r.kind} data-removed-kind={r.kind}>
                {t.removed.kinds[r.kind]}: {r.count}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="flex gap-2 border-t border-border pt-6 text-sm text-muted">
        <InfoIcon className="mt-0.5 shrink-0" />
        <span>{t.scriptsNotice}</span>
      </p>
    </section>
  );
}

/** A "needs a human check" item: plain title, who it matters to, and where to look. */
function ReviewItem({ rule, onLocate }: { rule: RuleResult; onLocate: LocateFn }) {
  const { t, locale } = useLocale();
  const explanation = getExplanation(rule.id, locale);
  return (
    <li data-rule-id={rule.id}>
      <p className="font-semibold">
        {explanation?.title ?? rule.help}{" "}
        <span className="text-sm font-normal text-muted">({t.issue.elements(rule.nodeCount)})</span>
      </p>
      {explanation && <p className="mt-0.5 text-sm text-muted">{explanation.who}</p>}
      <details className="disclosure mt-2">
        <summary>{t.review.places}</summary>
        <div className="mt-3">
          <AffectedElements rule={rule} rank={0} onLocate={onLocate} />
        </div>
      </details>
    </li>
  );
}
