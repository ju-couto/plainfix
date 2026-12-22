"use client";

import { useId, useState } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import type { PrioritisedRule } from "@/lib/summary/priority";
import { RichText } from "./rich-text";

const MAX_ELEMENTS_SHOWN = 10;

export function IssueCard({
  item,
  onLocate,
}: {
  item: PrioritisedRule;
  /** Selects the element in the HTML editor; returns false if it could not be found. */
  onLocate: (elementHtml: string) => boolean;
}) {
  const { t, locale } = useLocale();
  const { rule, rank, weight, score, bestPractice } = item;
  const explanation = getExplanation(rule.id, locale);
  const headingId = useId();
  const [locateMessage, setLocateMessage] = useState<{ index: number; text: string } | null>(null);

  const title = explanation?.title ?? rule.help;
  const severity = rule.impact ? t.severity[rule.impact] : t.severity.unknown;
  const shown = rule.nodes.slice(0, MAX_ELEMENTS_SHOWN);

  return (
    <article aria-labelledby={headingId} className="border-t border-neutral-300 py-5" data-rule-id={rule.id}>
      <p className="text-sm text-neutral-700">
        <span className="font-semibold">{t.issue.rank(rank)}</span>
        {rank === 1 && <span> · {t.issue.startHere}</span>}
      </p>
      <h4 id={headingId} className="text-lg font-semibold">
        {title}
      </h4>
      <p className="mt-1 text-sm text-neutral-700">
        {severity} · {t.issue.elements(rule.nodeCount)} · {t.issue.score(weight, rule.nodeCount, score)}
      </p>
      {bestPractice && <p className="mt-1 text-sm text-neutral-700">{t.issue.bestPractice}</p>}

      {explanation ? (
        <dl className="mt-3 grid gap-2">
          <div>
            <dt className="font-semibold">{t.issue.who}</dt>
            <dd>{explanation.who}</dd>
          </div>
          <div>
            <dt className="font-semibold">{t.issue.impact}</dt>
            <dd>{explanation.impact}</dd>
          </div>
        </dl>
      ) : (
        <div className="mt-3">
          <p>{t.issue.noExplanation}</p>
          <p className="mt-1 italic">{rule.description}</p>
        </div>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer font-semibold">{t.issue.details}</summary>
        <div className="mt-3 flex flex-col gap-4">
          <p>
            {t.issue.rule}: <code>{rule.id}</code> — {rule.help}
          </p>

          {explanation && (
            <div>
              <h5 className="font-semibold">{t.issue.howToFix}</h5>
              <ul className="list-disc pl-6">
                {explanation.fix.map((step) => (
                  <li key={step}>
                    <RichText text={step} />
                  </li>
                ))}
              </ul>
              {explanation.example && (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <figure>
                    <figcaption className="text-sm font-semibold">{t.issue.before}</figcaption>
                    <pre className="overflow-x-auto bg-neutral-100 p-2 text-sm">
                      <code>{explanation.example.before}</code>
                    </pre>
                  </figure>
                  <figure>
                    <figcaption className="text-sm font-semibold">{t.issue.after}</figcaption>
                    <pre className="overflow-x-auto bg-neutral-100 p-2 text-sm">
                      <code>{explanation.example.after}</code>
                    </pre>
                  </figure>
                </div>
              )}
            </div>
          )}

          <div>
            <h5 className="font-semibold">{t.issue.affected}</h5>
            <ol className="flex flex-col gap-3">
              {shown.map((node, index) => (
                <li key={`${node.target.join(",")}-${index}`} className="flex flex-col gap-1">
                  <pre className="overflow-x-auto bg-neutral-100 p-2 text-sm">
                    <code>{node.html}</code>
                  </pre>
                  <p className="text-sm">
                    {t.issue.selector}: <code className="break-all">{node.target.join(" ")}</code>
                  </p>
                  {node.failureSummary && (
                    <p className="text-sm whitespace-pre-line">
                      <span className="font-semibold">
                        {t.issue.axeSays}
                        {t.issue.axeLanguageNote}:{" "}
                      </span>
                      {node.failureSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      className="border px-3 py-1 text-sm"
                      onClick={() => {
                        const found = onLocate(node.html);
                        setLocateMessage({ index, text: found ? t.issue.found : t.issue.notFound });
                      }}
                    >
                      {t.issue.findInCode}
                    </button>
                    <span role="status" className="text-sm">
                      {locateMessage?.index === index ? locateMessage.text : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            {rule.nodeCount > shown.length && (
              <p className="mt-2 text-sm">{t.issue.moreElements(rule.nodeCount - shown.length)}</p>
            )}
          </div>

          {rule.helpUrl && (
            <p>
              <a href={rule.helpUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {t.issue.docs} <span className="text-sm">{t.issue.opensNewTab}</span>
              </a>
            </p>
          )}
        </div>
      </details>
    </article>
  );
}
