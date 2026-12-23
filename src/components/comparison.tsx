"use client";

import type { ComponentType, Ref, SVGProps } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import { useRuleTexts } from "@/i18n/use-rule-texts";
import type { Comparison, RuleComparison } from "@/lib/summary/compare";
import { CheckIcon, DashIcon, PlusIcon } from "./icons";

type Tone = "good" | "neutral" | "bad";

const TONE_TEXT: Record<Tone, string> = { good: "text-good", neutral: "text-text", bad: "text-bad" };

interface Group {
  key: "resolved" | "remaining" | "new";
  title: string;
  rules: RuleComparison[];
  tone: Tone;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Two bars on one scale, so the drop (or rise) in affected places is visible at a glance. */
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

/**
 * The proof that a fix worked. The three counts always sit side by side, on
 * phones too, so the answer ("did it get better?") is visible in one look;
 * the lists of problems follow below them (in columns on wider screens).
 * Colour is never alone: each group has a word, an icon and a number.
 */
export function ComparisonView({
  comparison,
  time,
  headingRef,
  onNewBaseline,
}: {
  comparison: Comparison;
  /** When the first analysis ran. */
  time: string;
  headingRef?: Ref<HTMLHeadingElement>;
  onNewBaseline: () => void;
}) {
  const { t, locale } = useLocale();
  const texts = useRuleTexts();
  const groups: Group[] = [
    { key: "resolved", title: t.compare.resolved, rules: comparison.resolved, tone: "good", icon: CheckIcon },
    { key: "remaining", title: t.compare.remaining, rules: comparison.remaining, tone: "neutral", icon: DashIcon },
    { key: "new", title: t.compare.new, rules: comparison.new, tone: "bad", icon: PlusIcon },
  ];
  const label = (r: RuleComparison) => getExplanation(r.id, locale)?.title ?? texts?.[r.id]?.help ?? r.help;

  return (
    <section aria-labelledby="compare-heading" className="flex flex-col gap-6" data-testid="comparison">
      <div>
        <h2 id="compare-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold outline-offset-4">
          {t.compare.heading}
        </h2>
        <p className="mt-1 text-muted">{t.compare.intro(time)}</p>
        {comparison.modeChanged && <p className="mt-2 font-semibold">{t.compare.modeChanged}</p>}
      </div>

      <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-6">
        {groups.map(({ key, title, rules, tone, icon: Icon }) => (
          <h3
            key={key}
            id={`compare-${key}`}
            className={`flex flex-col justify-between border-t-2 border-border pt-3 ${rules.length > 0 ? TONE_TEXT[tone] : "text-muted"}`}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold sm:text-base">
              <Icon className="shrink-0" />
              {title}
            </span>
            <span className="text-4xl leading-tight font-semibold tabular-nums sm:text-5xl" data-testid={`${key}-count`}>
              {rules.length}
            </span>
          </h3>
        ))}
        {groups.map(({ key, title, rules }) => (
          <div key={key} data-testid={key} className="col-span-3 sm:col-span-1 sm:row-start-2">
            <p className="mb-1 text-sm font-semibold sm:hidden" aria-hidden="true">
              {title}
            </p>
            {rules.length === 0 ? (
              <p className="text-sm text-muted">{t.compare.noneInGroup}</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm" aria-labelledby={`compare-${key}`}>
                {rules.map((r) => (
                  <li key={r.id} data-rule-id={r.id} data-change={r.change}>
                    <span className="font-medium">{label(r)}</span>
                    <span className="block text-muted tabular-nums">
                      {t.compare.changes[r.change]} · {t.compare.counts(r.elementsBefore, r.elementsAfter)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <ElementBars before={comparison.elementsBefore} after={comparison.elementsAfter} />

      <div className="no-print flex flex-col items-start gap-0.5">
        <button type="button" className="btn-text" onClick={onNewBaseline} aria-describedby="new-baseline-hint">
          {t.input.newBaseline}
        </button>
        <p id="new-baseline-hint" className="text-sm text-muted">
          {t.input.newBaselineHint}
        </p>
      </div>
    </section>
  );
}
