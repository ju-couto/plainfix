"use client";

import type { Ref } from "react";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import { translateRule } from "@/lib/analysis/axe-locale";
import type { AnalysisResult } from "@/lib/analysis/types";
import { prioritise, totalElements } from "@/lib/summary/priority";
import { IssueCard } from "./issue-card";

export function Results({
  result,
  onLocate,
  headingRef,
}: {
  result: AnalysisResult;
  onLocate: (elementHtml: string) => boolean;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useLocale();
  const texts = useRuleTexts();
  const ranked = prioritise(result.violations.map((r) => translateRule(r, texts)));
  const needsReview = result.needsReview.map((r) => translateRule(r, texts));
  const elements = totalElements(result.violations);

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-8" data-testid="results">
      <div>
        <h2 id="results-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold">
          {t.summary.heading}
        </h2>
        <p className="mt-2 text-lg" data-testid="results-count">
          {ranked.length === 0 ? t.summary.none : t.summary.count(ranked.length, elements)}
        </p>
        <p className="mt-2">{t.limitsNotice}</p>
        <p className="mt-1 text-sm text-neutral-700">{t.summary.engine(result.engineVersion, result.durationMs)}</p>
      </div>

      {ranked.length > 0 && (
        <section aria-labelledby="fix-first-heading" data-testid="violations">
          <h3 id="fix-first-heading" className="text-lg font-semibold">
            {t.summary.fixFirst}
          </h3>
          <p className="mt-1" data-testid="criterion">
            {t.summary.criterion}
          </p>
          <div className="mt-2">
            {ranked.map((item) => (
              <IssueCard key={item.rule.id} item={item} onLocate={onLocate} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="review-heading" data-testid="needs-review">
        <h3 id="review-heading" className="text-lg font-semibold">
          {t.review.heading}
        </h3>
        {needsReview.length === 0 ? (
          <p>{t.review.none}</p>
        ) : (
          <>
            <p className="mt-1">{t.review.intro}</p>
            <ul className="mt-2 list-disc pl-6">
              {needsReview.map((r) => (
                <li key={r.id} data-rule-id={r.id}>
                  {r.help} <span className="text-sm">({t.issue.elements(r.nodeCount)}, <code>{r.id}</code>)</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {result.notEvaluated.length > 0 && (
        <section aria-labelledby="not-evaluated-heading" data-testid="not-evaluated">
          <h3 id="not-evaluated-heading" className="text-lg font-semibold">
            {t.notEvaluated.heading}
          </h3>
          <p className="mt-1">{t.notEvaluated.intro}</p>
          <dl className="mt-2 flex flex-col gap-2">
            {(["page-level-rule", "removed-for-safety"] as const).map((reason) => {
              const ids = result.notEvaluated.filter((n) => n.reason === reason).map((n) => n.ruleId);
              if (ids.length === 0) return null;
              return (
                <div key={reason}>
                  <dt>{t.notEvaluated.reasons[reason]}</dt>
                  <dd className="text-sm">
                    {ids.map((id, i) => (
                      <span key={id}>
                        {i > 0 && ", "}
                        <code>{id}</code>
                      </span>
                    ))}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {result.externalResources.length > 0 && (
        <section aria-labelledby="external-heading" data-testid="external">
          <h3 id="external-heading" className="text-lg font-semibold">
            {t.external.heading}
          </h3>
          <p className="mt-1">{t.external.intro}</p>
          <ul className="mt-2 list-disc pl-6">
            {result.externalResources.map((r) => (
              <li key={`${r.kind}-${r.url}`}>
                {t.external.kinds[r.kind]}: <code className="break-all">{r.url}</code>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.removed.length > 0 && (
        <section aria-labelledby="removed-heading" data-testid="removed">
          <h3 id="removed-heading" className="text-lg font-semibold">
            {t.removed.heading}
          </h3>
          <p className="mt-1">{t.removed.intro}</p>
          <ul className="mt-2 list-disc pl-6">
            {result.removed.map((r) => (
              <li key={r.kind} data-removed-kind={r.kind}>
                {t.removed.kinds[r.kind]}: {r.count}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-sm">{t.scriptsNotice}</p>
    </section>
  );
}
