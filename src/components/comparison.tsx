"use client";

import type { Ref } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import type { Comparison, RuleComparison } from "@/lib/summary/compare";

function Group({
  id,
  title,
  rules,
  testId,
}: {
  id: string;
  title: string;
  rules: RuleComparison[];
  testId: string;
}) {
  const { t, locale } = useLocale();
  const texts = useRuleTexts();
  return (
    <section aria-labelledby={id} data-testid={testId} className="flex flex-col gap-2">
      <h3 id={id} className="flex items-baseline gap-2">
        <span className="text-4xl font-semibold" data-testid={`${testId}-count`}>
          {rules.length}
        </span>
        <span className="text-lg">{title}</span>
      </h3>
      {rules.length === 0 ? (
        <p className="text-sm">{t.compare.noneInGroup}</p>
      ) : (
        <ul className="flex flex-col gap-1 text-sm">
          {rules.map((r) => (
            <li key={r.id} data-rule-id={r.id} data-change={r.change}>
              {getExplanation(r.id, locale)?.title ?? texts?.[r.id]?.help ?? r.help}{" "}
              <span className="text-neutral-700">
                ({t.compare.changes[r.change]}, {t.compare.counts(r.elementsBefore, r.elementsAfter)})
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ComparisonView({
  comparison,
  headingRef,
}: {
  comparison: Comparison;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useLocale();
  return (
    <section aria-labelledby="compare-heading" className="flex flex-col gap-4" data-testid="comparison">
      <div>
        <h2 id="compare-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold">
          {t.compare.heading}
        </h2>
        <p className="mt-1">{t.compare.intro}</p>
        <p className="mt-1" data-testid="comparison-elements">
          {t.compare.elements(comparison.elementsBefore, comparison.elementsAfter)}
        </p>
        {comparison.modeChanged && <p className="mt-1 font-semibold">{t.compare.modeChanged}</p>}
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        <Group id="compare-resolved" title={t.compare.resolved} rules={comparison.resolved} testId="resolved" />
        <Group id="compare-remaining" title={t.compare.remaining} rules={comparison.remaining} testId="remaining" />
        <Group id="compare-new" title={t.compare.new} rules={comparison.new} testId="new" />
      </div>
    </section>
  );
}
