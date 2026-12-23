"use client";

import { useId, useState } from "react";
import { getExplanation } from "@/content/explanations";
import { useLocale } from "@/i18n/locale-context";
import type { RuleResult } from "@/lib/analysis/types";
import type { PrioritisedRule } from "@/lib/summary/priority";
import { SearchIcon } from "./icons";
import type { LocateFn } from "./results";
import { RichText } from "./rich-text";

const MAX_ELEMENTS_SHOWN = 10;

/**
 * One problem, in two layers. Layer 1 (always visible) says how serious it
 * is, who it affects and what happens to them, with no code or jargon.
 * Layer 2 (on request) has the priority calculation, the rule, how to fix it
 * and the affected elements.
 */
export function IssueCard({ item, onLocate }: { item: PrioritisedRule; onLocate: LocateFn }) {
  const { t, locale } = useLocale();
  const { rule, rank, weight, score, bestPractice } = item;
  const explanation = getExplanation(rule.id, locale);
  const headingId = useId();

  const title = explanation?.title ?? rule.help;
  const severity = rule.impact ? t.severity[rule.impact] : t.severity.unknown;

  return (
    <li className="border-t border-border py-6 first:border-t-0 first:pt-2" data-rule-id={rule.id}>
      <article aria-labelledby={headingId} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3">
        <span aria-hidden="true" className="pt-0.5 text-2xl leading-none font-semibold text-muted tabular-nums">
          {rank}
        </span>
        <div className="min-w-0">
          <h4 id={headingId} className="text-lg leading-snug font-semibold text-balance">
            <span className="sr-only">{rank}. </span>
            {title}
          </h4>
          <p className="mt-1 text-sm text-muted">
            <span className="font-semibold text-text">{severity}</span>
            {rank === 1 && <span className="font-semibold text-text"> · {t.issue.startHere}</span>} ·{" "}
            {t.issue.elements(rule.nodeCount)}
          </p>
          {bestPractice && <p className="mt-1 text-sm text-muted">{t.issue.bestPractice}</p>}

          {explanation ? (
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-6">
              <div>
                <dt className="text-sm font-semibold text-muted">{t.issue.who}</dt>
                <dd className="mt-0.5">{explanation.who}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-muted">{t.issue.impact}</dt>
                <dd className="mt-0.5">{explanation.impact}</dd>
              </div>
            </dl>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted">{t.issue.noExplanation}</p>
              <p className="mt-1">{rule.description}</p>
            </div>
          )}

          <details className="disclosure mt-4">
            <summary>{t.issue.details}</summary>
            <div className="mt-4 flex flex-col gap-5">
              <dl className="flex flex-col gap-1 text-sm">
                <div>
                  <dt className="inline text-muted">{t.issue.priority}: </dt>
                  <dd className="inline tabular-nums">{t.issue.score(weight, rule.nodeCount, score)}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t.issue.rule}: </dt>
                  <dd className="inline">
                    <code>{rule.id}</code> — {rule.help}
                  </dd>
                </div>
              </dl>

              {explanation && (
                <div>
                  <h5 className="mb-1.5 font-semibold">{t.issue.howToFix}</h5>
                  <ul className="flex list-disc flex-col gap-1 pl-5">
                    {explanation.fix.map((step) => (
                      <li key={step}>
                        <RichText text={step} />
                      </li>
                    ))}
                  </ul>
                  {explanation.example && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <figure>
                        <figcaption className="mb-1 text-sm font-semibold text-muted">{t.issue.before}</figcaption>
                        <pre className="code-block">
                          <code>{explanation.example.before}</code>
                        </pre>
                      </figure>
                      <figure>
                        <figcaption className="mb-1 text-sm font-semibold text-muted">{t.issue.after}</figcaption>
                        <pre className="code-block">
                          <code>{explanation.example.after}</code>
                        </pre>
                      </figure>
                    </div>
                  )}
                </div>
              )}

              <div>
                <h5 className="mb-1.5 font-semibold">{t.issue.affected}</h5>
                <AffectedElements rule={rule} rank={rank} onLocate={onLocate} />
              </div>

              {rule.helpUrl && (
                <p>
                  <a href={rule.helpUrl} target="_blank" rel="noopener noreferrer">
                    {t.issue.docs} <span className="text-sm">{t.issue.opensNewTab}</span>
                  </a>
                </p>
              )}
            </div>
          </details>
        </div>
      </article>
    </li>
  );
}

/** The elements axe-core flagged for a rule, each with "Find in code". */
export function AffectedElements({ rule, rank, onLocate }: { rule: RuleResult; rank: number; onLocate: LocateFn }) {
  const { t } = useLocale();
  const [locateMessage, setLocateMessage] = useState<{ index: number; text: string } | null>(null);
  const shown = rule.nodes.slice(0, MAX_ELEMENTS_SHOWN);
  return (
    <>
      <ol className="flex flex-col gap-4">
        {shown.map((node, index) => (
          <li key={`${node.target.join(",")}-${index}`} className="flex flex-col gap-1">
            <pre className="code-block">
              <code>{node.html}</code>
            </pre>
            <p className="text-sm">
              <span className="text-muted">{t.issue.selector}:</span>{" "}
              <code className="break-all">{node.target.join(" ")}</code>
            </p>
            {node.failureSummary && (
              <p className="text-sm whitespace-pre-line">
                <span className="font-semibold text-muted">
                  {t.issue.axeSays}
                  {t.issue.axeLanguageNote}:{" "}
                </span>
                <span lang="en">{node.failureSummary}</span>
              </p>
            )}
            <div className="no-print flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn-secondary btn-small"
                onClick={(e) => {
                  const found = onLocate(node.html, { rank, button: e.currentTarget });
                  setLocateMessage({ index, text: found ? t.issue.found : t.issue.notFound });
                }}
              >
                <SearchIcon />
                {t.issue.findInCode}
              </button>
              <span role="status" className="text-sm text-muted">
                {locateMessage?.index === index ? locateMessage.text : ""}
              </span>
            </div>
          </li>
        ))}
      </ol>
      {rule.nodeCount > shown.length && (
        <p className="mt-3 text-sm text-muted">{t.issue.moreElements(rule.nodeCount - shown.length)}</p>
      )}
    </>
  );
}
