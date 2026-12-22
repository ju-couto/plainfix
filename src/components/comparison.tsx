"use client";

import type { ComponentType, Ref, SVGProps } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import type { Comparison, RuleComparison } from "@/lib/summary/compare";
import { CheckIcon, DashIcon, PlusIcon } from "./icons";

type Tone = "good" | "neutral" | "bad";

const TONE_TEXT: Record<Tone, string> = { good: "text-good", neutral: "text-text", bad: "text-bad" };

function Group({
  id,
  title,
  rules,
  testId,
  tone,
  icon: Icon,
}: {
  id: string;
  title: string;
  rules: RuleComparison[];
  testId: string;
  tone: Tone;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  const { t, locale } = useLocale();
  const texts = useRuleTexts();
  // Colour only when the group has something in it, and never without the word and icon.
  const toneClass = rules.length > 0 ? TONE_TEXT[tone] : "text-muted";
  return (
    <section aria-labelledby={id} data-testid={testId} className="flex flex-col gap-3 border-t-2 border-border pt-3">
      <h3 id={id} className={`flex flex-col ${toneClass}`}>
        <span className="flex items-center gap-1.5 font-semibold">
          <Icon />
          {title}
        </span>
        <span className="text-5xl leading-tight font-semibold tabular-nums" data-testid={`${testId}-count`}>
          {rules.length}
        </span>
      </h3>
      {rules.length === 0 ? (
        <p className="text-sm text-muted">{t.compare.noneInGroup}</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {rules.map((r) => (
            <li key={r.id} data-rule-id={r.id} data-change={r.change}>
              <span className="font-medium">{getExplanation(r.id, locale)?.title ?? texts?.[r.id]?.help ?? r.help}</span>
              <span className="block text-muted tabular-nums">
                {t.compare.changes[r.change]} · {t.compare.counts(r.elementsBefore, r.elementsAfter)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Two bars on one scale, so the drop (or rise) in affected elements is visible at a glance. */
function ElementBars({ before, after }: { before: number; after: number }) {
  const { t } = useLocale();
  const max = Math.max(before, after, 1);
  const rows = [
    { label: t.compare.before, value: before, bar: "bg-control" },
    { label: t.compare.now, value: after, bar: after < before ? "bg-good" : after > before ? "bg-bad" : "bg-control" },
  ];
  return (
    <div className="flex flex-col gap-2" data-testid="comparison-elements">
      <p className="sr-only">{t.compare.elements(before, after)}</p>
      <p className="text-sm font-semibold" aria-hidden="true">
        {t.compare.elementsLabel}
      </p>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2" aria-hidden="true">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-sm text-muted">{row.label}</dt>
            <dd className="h-3 overflow-hidden rounded-sm bg-surface">
              <div
                className={`h-full rounded-sm ${row.bar} transition-[width] duration-300 ease-out`}
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </dd>
            <dd className="text-right text-sm font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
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
    <section aria-labelledby="compare-heading" className="flex flex-col gap-6" data-testid="comparison">
      <div>
        <h2 id="compare-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-offset-4">
          {t.compare.heading}
        </h2>
        <p className="mt-1 text-muted">{t.compare.intro}</p>
        {comparison.modeChanged && <p className="mt-2 font-semibold">{t.compare.modeChanged}</p>}
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        <Group
          id="compare-resolved"
          title={t.compare.resolved}
          rules={comparison.resolved}
          testId="resolved"
          tone="good"
          icon={CheckIcon}
        />
        <Group
          id="compare-remaining"
          title={t.compare.remaining}
          rules={comparison.remaining}
          testId="remaining"
          tone="neutral"
          icon={DashIcon}
        />
        <Group id="compare-new" title={t.compare.new} rules={comparison.new} testId="new" tone="bad" icon={PlusIcon} />
      </div>
      <ElementBars before={comparison.elementsBefore} after={comparison.elementsAfter} />
    </section>
  );
}
