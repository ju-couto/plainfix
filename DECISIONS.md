# Decisions

Product and technical decisions for Plainfix, with the reason for each.

## Name: Plainfix

The working name was "A11yProof". It is already used by several products, including a paid SaaS with the same "find, fix and prove" idea, a browser extension and an open-source repository with an almost identical concept. Plainfix says what the tool is for: plain-language explanations that help people fix problems. It also avoids "a11y", which the main audience often does not know.

## Zero cost, no server in version 1

Everything in version 1 runs in the visitor's browser. The site is a static export (`output: "export"`) hosted on Vercel's free Hobby plan, with no serverless functions. Analysis, explanations and examples work without AI and without a backend.

## Running axe-core with real rendering

Colour contrast and visibility depend on layout and computed CSS, so axe-core must run in a real browser rendering, not on a parsed DOM.

- Chosen: a hidden, sandboxed `<iframe srcdoc>` in the visitor's own browser, at a fixed 1280×800 viewport so results are stable.
- Rejected: jsdom (no layout, so axe-core cannot compute contrast) and headless Chromium on a server (needs a server, costs money and receives users' code).

## Isolating pasted code

Pasted HTML is untrusted. Three independent layers:

1. **Sandbox with an opaque origin**: `sandbox="allow-scripts"` without `allow-same-origin`. The document cannot read the Plainfix page, its storage or cookies, cannot navigate the top page, open popups or submit forms.
2. **Content-Security-Policy** as the first element of `<head>`: only scripts with a random per-run nonce run (axe-core and a small runner). Inline handlers and `javascript:` URLs are blocked, and `default-src 'none'` stops every network request.
3. **Sanitising** before rendering: scripts, `<noscript>`, event handlers, `javascript:` URLs, `<base>`, `<meta http-equiv>` and `<link>` are removed; nested frames and objects are kept as empty shells so rules about them still run.

Layer 3 is best-effort (HTML sanitising has a long history of bypasses); layers 1 and 2 are what make a sanitiser bug harmless. The end-to-end tests check each malicious input through the whole pipeline, and separately check that layers 1 and 2 stop unsanitised markup on their own.

Results come back through `postMessage`, are accepted only from that iframe's window with the run's random id, and are validated field by field. The iframe is removed after each run.

External images, fonts and stylesheets are never loaded. They are listed so the user knows the result may differ from the live page (for example, contrast over a background image).

## Rules checked

WCAG 2.0 and 2.1, levels A and AA, plus axe-core's best-practice rules (landmarks, heading order and similar). Best-practice findings are labelled as such, so they are not presented as WCAG failures. WCAG 2.2 rules can be added later.

## Fragment or complete page

The user says whether the code is a fragment or a complete page. For fragments, rules that only make sense for a whole document (title, `lang`, main landmark, regions, level-one heading, bypass blocks, viewport) are switched off and listed as "not evaluated", with the reason, instead of being reported as errors.

## Size limit and responsiveness

HTML and CSS together are limited to 100 KB, and an analysis is stopped after 20 seconds. The user can cancel a running analysis.

## Examples

Five fictional examples (sign-up form, navigation menu, product card, modal dialog, complete page), each with different problems, so people can try the tool without code of their own. All names in them are made up.

Two more come from the author's undergraduate thesis, which compared a multi-step form built without accessibility practices to one built with them. They were React components; they were converted to static HTML because Plainfix does not run scripts:

- The three steps, originally shown one at a time, are shown one after another, so every field of every step is analysed.
- Values are the initial state; event handlers are dropped.
- The page shell (identical in both versions) gained a `<title>` and `lang="pt-BR"` (the original said `lang="en"` for Portuguese content). The study ran axe-core on `<body>` only, so the shell was never part of the comparison; Plainfix checks the whole page, and without this change both versions would show a missing-title violation unrelated to the forms. The form markup is unchanged.
- An icon loaded from an external icon CDN was replaced by an equivalent inline image, still without alt text, so the original problem is kept without loading anything from outside.

## What to fix first

Problems are ordered by **severity weight × number of affected elements**, with axe-core's impact as the severity (critical 4, serious 3, moderate 2, minor 1). Ties go to the more severe problem. The formula is shown on screen next to the list, and each problem shows its own calculation, so anyone can check the order by hand. No AI is involved in deciding what is a problem or how important it is.

Best-practice rules (axe-core recommendations that are not WCAG success criteria) stay in the same list but are labelled as such.

## Two layers per problem

1. Who is affected and what happens to them, in plain language, for anyone on the team.
2. Collapsed by default: the axe-core rule, how to fix it with a before/after example, the affected elements with axe-core's own message, a button that selects the element in the editor, and the link to axe-core's documentation.

The plain-language text is written by hand in English and Portuguese for 26 common rules, including every rule the examples trigger. Other rules show axe-core's own description and documentation link.

## Before and after

The first analysis of a piece of code is the baseline; every later "Check again" is compared with it. Problems are matched by axe-core rule, not by element: element selectors change as soon as the code is edited (one wrapper shifts every position-based selector), so element matching would report fixed problems as new. Each rule is shown as resolved, still there (with element counts before → after) or new. Loading an example, changing the mode or choosing "use this result as the new starting point" resets the baseline.

## Comparing only the same code

The before and after is only meaningful when the same code is being fixed. If someone analyses an example and then pastes their own component, comparing the two would report every problem in their code as "new". So before comparing, Plainfix checks how much of the first version survives: if fewer than half of its non-empty lines (ignoring indentation) are still there, the new analysis starts a fresh comparison and says so. Fixing problems changes a few lines; replacing the code changes almost all of them. The rule is simple enough to explain in one sentence, which matters more here than catching every edge case. The comparison also shows when the first analysis ran, and the result says when the code has changed since it was produced.

## Severity in plain words

axe-core's four levels are shown as a scale with one grammatical form and an obvious order: "Blocks people", "Makes it very hard", "Makes it harder", "Minor annoyance" (in Portuguese: "Impede o uso", "Dificulta muito", "Dificulta", "Incomoda pouco"). The earlier labels mixed forms, and "Blocks some people" read milder than "Serious barrier" to people outside the field. The priority calculation (severity × affected elements) stays visible: the rule is explained once above the list, and each problem shows its own calculation in the technical layer, so the first layer has no arithmetic.

## Languages and axe-core

axe-core always runs in English. Its translations are templates compiled with `eval`, which the sandbox's CSP forbids, and allowing `unsafe-eval` there would weaken the main security barrier. Instead, the interface shows rule names and descriptions from axe-core's Portuguese locale file (plain text, nothing evaluated). axe-core's per-element technical message stays in English and is labelled as such.

## Language by address

English is at `/` and Portuguese at `/pt`, each with its own root layout, so the static HTML already has the right `<html lang>` before any script runs (screen readers choose their voice from it) and each language can be linked to directly. A language switch is a full page load; the code being worked on is carried across in the tab's `sessionStorage`, read once and deleted. Results are not carried over: the person analyses again.

## Visual design

The interface is a working tool, so it should feel familiar: system fonts, standard controls, two columns on wide screens (code on the left, results on the right) and one column on phones. Neutral colours with a faint violet tint; deep violet (`#653eae` on light, `#bca9f7` on dark) only on what can be clicked: buttons, links, disclosures and the focus ring. Violet was chosen after comparing alternatives: it reaches 7.4:1 on light and 9.1:1 on dark, and it does not compete with the status colours (green, red, amber) or blur into them for people with colour vision deficiencies. Status colours always come with a word and an icon. Light and dark themes follow the operating system setting. No badges, gradients or decorative cards; problems are separated by rules, not boxes.

The before and after leads with three large counts (resolved, still there, new) and two bars for affected elements on the same scale, so someone who does not read code can tell at a glance whether things got better.

## Sharing the result

The result can be copied as Markdown (for an issue, a pull request or a chat) or printed / saved as PDF. Both include the before and after when there is one, and both carry the notice that automated checks do not find every problem. The pasted code itself is not included: it may be long or confidential, and the report already shows the affected elements. There is no shareable link, because that would need a server to store results.

## Accessibility of Plainfix itself

The target is WCAG 2.1 AA. The end-to-end tests run axe-core on Plainfix's own interface in both themes and both languages, before and after an analysis with every technical section open, and also check keyboard operation, visible focus, the skip link, reduced motion and the absence of sideways scrolling on a phone. Like the analyses Plainfix runs, these checks are a floor: keyboard and screen reader passes are also done by hand.

## Testing with people: postponed

The plan included a short moderated test with 2–3 people, at least one of them not a programmer. It has been postponed: for now the interface was reviewed against usability heuristics and audited technically instead, which catches clarity and quality problems but is not a substitute for watching real people use it. The test script is ready in `docs/usability-test.md`. No user test results exist yet, and none are claimed.

## Out of scope for now

- **Analysis by URL** (possible next step). Fetching a live page needs a server or proxy to get around cross-origin rules, which adds cost, abuse risk (the server could be used to fetch arbitrary URLs) and privacy questions. It also brings JavaScript-rendered pages, which Plainfix does not execute. Pasting code covers the main audience first.
- Running JavaScript, browser extension, login, history, public result links, content database.

## Licence

MIT for Plainfix's own code. axe-core keeps its own licence (MPL-2.0); its file is copied unmodified at build time with its licence.
