import { getExplanation } from "@/content/explanations";
import type { Locale } from "@/i18n/locales";
import { messages } from "@/i18n/messages";
import { translateRule, type RuleTexts } from "@/lib/analysis/axe-locale";
import type { AnalysisResult } from "@/lib/analysis/types";
import type { Comparison, RuleComparison } from "@/lib/summary/compare";
import { prioritise, totalElements } from "@/lib/summary/priority";

/**
 * The shareable report. Plain Markdown so it pastes cleanly into an issue,
 * a pull request, a document or a chat, with no login and no server.
 * The limits notice is always included, as on screen.
 */

const MAX_ELEMENTS_LISTED = 5;

/** Keeps pasted HTML and selectors from breaking the Markdown around them. */
function inlineCode(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const fence = clean.includes("`") ? "``" : "`";
  return `${fence}${fence === "``" ? " " : ""}${clean}${fence === "``" ? " " : ""}${fence}`;
}

function escapeText(text: string): string {
  return text.replace(/([\\*_[\]<>#|])/g, "\\$1");
}

export interface ReportInput {
  result: AnalysisResult;
  comparison: Comparison | null;
  locale: Locale;
  /** Already formatted for the reader's locale. */
  date: string;
  ruleTexts: RuleTexts | null;
  /** When the first analysis of the comparison ran, already formatted. */
  comparisonTime?: string;
}

export function buildMarkdownReport({ result, comparison, locale, date, ruleTexts, comparisonTime }: ReportInput): string {
  const t = messages[locale];
  const lines: string[] = [];
  const title = (ruleId: string, fallback: string) => escapeText(getExplanation(ruleId, locale)?.title ?? fallback);
  const help = (r: { id: string; help: string; description: string }) => translateRule(r, ruleTexts).help;

  lines.push(`# ${t.report.title}`, "");
  lines.push(t.report.generated(date), "");
  lines.push(`> ${t.limitsNotice}`, ">", `> ${t.scriptsNotice}`, "");
  lines.push(`${t.report.mode[result.mode]} · ${t.summary.engine(result.engineVersion, result.durationMs)}`, "");

  if (comparison) {
    lines.push(`## ${t.compare.heading}`, "");
    if (comparisonTime) lines.push(t.compare.intro(comparisonTime), "");
    lines.push(t.compare.elements(comparison.elementsBefore, comparison.elementsAfter), "");
    if (comparison.modeChanged) lines.push(`**${t.compare.modeChanged}**`, "");
    const group = (name: string, rules: RuleComparison[]) => {
      lines.push(`### ${name}: ${rules.length}`, "");
      if (rules.length === 0) lines.push(`- ${t.compare.noneInGroup}`);
      for (const r of rules) {
        const label = getExplanation(r.id, locale)?.title ?? ruleTexts?.[r.id]?.help ?? r.help;
        lines.push(
          `- ${escapeText(label)} (${t.compare.changes[r.change]}, ${t.compare.counts(r.elementsBefore, r.elementsAfter)}) ${inlineCode(r.id)}`,
        );
      }
      lines.push("");
    };
    group(t.compare.resolved, comparison.resolved);
    group(t.compare.remaining, comparison.remaining);
    group(t.compare.new, comparison.new);
  }

  lines.push(`## ${t.summary.heading}`, "");
  const ranked = prioritise(result.violations);
  if (ranked.length === 0) {
    lines.push(t.summary.none, "");
  } else {
    lines.push(t.summary.count(ranked.length, totalElements(result.violations)), "");
    lines.push(`### ${t.report.whatToFix}`, "");
    lines.push(t.summary.criterion, "");
    for (const item of ranked) {
      const { rule } = item;
      const explanation = getExplanation(rule.id, locale);
      const severity = rule.impact ? t.severity[rule.impact] : t.severity.unknown;
      lines.push(`#### ${t.issue.rankedTitle(item.rank, title(rule.id, help(rule)))}`, "");
      lines.push(
        `${severity} · ${t.issue.elements(rule.nodeCount)} · ${t.issue.score(item.weight, rule.nodeCount, item.score)}`,
      );
      if (item.bestPractice) lines.push("", t.issue.bestPractice);
      lines.push("");
      if (explanation) {
        lines.push(`- **${t.issue.who}:** ${explanation.who}`);
        lines.push(`- **${t.issue.impact}:** ${explanation.impact}`);
        lines.push(`- **${t.issue.howToFix}:** ${explanation.fix.join(" ")}`);
      } else {
        lines.push(`- ${escapeText(translateRule(rule, ruleTexts).description)}`);
      }
      lines.push(`- **${t.report.rule}:** ${inlineCode(rule.id)} — ${escapeText(help(rule))}`);
      const listed = rule.nodes.slice(0, MAX_ELEMENTS_LISTED);
      lines.push(`- **${t.report.elements}:** ${listed.map((n) => inlineCode(n.target.join(" "))).join(", ")}`);
      if (rule.nodeCount > listed.length) lines.push(`  ${t.report.moreElements(rule.nodeCount - listed.length)}`);
      if (rule.helpUrl) lines.push(`- **${t.report.docs}:** ${rule.helpUrl}`);
      lines.push("");
    }
  }

  lines.push(`## ${t.review.heading}`, "");
  if (result.needsReview.length === 0) {
    lines.push(t.review.none, "");
  } else {
    lines.push(t.review.intro, "");
    for (const r of result.needsReview) {
      lines.push(`- ${title(r.id, help(r))} (${t.issue.elements(r.nodeCount)}, ${inlineCode(r.id)})`);
    }
    lines.push("");
  }

  if (result.notEvaluated.length > 0) {
    lines.push(`## ${t.notEvaluated.heading}`, "", t.notEvaluated.intro, "");
    for (const reason of ["page-level-rule", "removed-for-safety"] as const) {
      const ids = result.notEvaluated
        .filter((n) => n.reason === reason)
        .map((n) => {
          const name = t.notEvaluated.ruleNames[n.ruleId];
          return name ? `${escapeText(name)} (${inlineCode(n.ruleId)})` : inlineCode(n.ruleId);
        });
      if (ids.length) lines.push(`- ${t.notEvaluated.reasons[reason]} ${ids.join(", ")}`);
    }
    lines.push("");
  }

  if (result.externalResources.length > 0) {
    lines.push(`## ${t.external.heading}`, "", t.external.intro, "");
    for (const r of result.externalResources) lines.push(`- ${t.external.kinds[r.kind]}: ${inlineCode(r.url)}`);
    lines.push("");
  }

  if (result.removed.length > 0) {
    lines.push(`## ${t.removed.heading}`, "", t.removed.intro, "");
    for (const r of result.removed) lines.push(`- ${escapeText(t.removed.kinds[r.kind])}: ${r.count}`);
    lines.push("");
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
