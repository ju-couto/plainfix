# Plainfix

Paste HTML and CSS, see who each accessibility problem affects and what to fix first, fix it, and prove the fix worked with a new analysis.

**Try it:** [plainfix-ten.vercel.app](https://plainfix-ten.vercel.app/) (English) · [/pt](https://plainfix-ten.vercel.app/pt) (Portuguese)

![Plainfix after a fix: the before and after shows 2 problems resolved, 3 still there and 0 new, next to the code that was edited](docs/images/plainfix.png)

## The problem

Automated accessibility checkers are good at finding problems and bad at explaining them. They report a rule id, a WCAG reference and a technical sentence ("ARIA commands must have an accessible name"). People who build pages without being accessibility specialists are left with three questions the report does not answer:

- **Who does this hurt, and how?** Without that, everything looks equally abstract.
- **What should I fix first?** A long list without an order is easy to put off.
- **Did my fix work?** Running the checker again gives another list, not an answer.

Plainfix comes from an undergraduate thesis that compared two versions of the same multi-step form, one built without accessibility practices and one built with them. axe-core found problems in four categories in the first (contrast, text alternatives, form labels and page landmarks) and none in the second. Both forms are included in Plainfix as examples, converted to static HTML. The tool itself is general: it works on any HTML and CSS, not only forms.

## Who it is for

- **Mainly, people who build pages but are not accessibility specialists:** front-end and full-stack developers, students, and people who generate screens with AI tools and want to check them before shipping.
- **Also, people who work with them:** design, product, QA and content, who need to understand a result and pass it on without reading code.

## How it works

1. **Paste HTML (and CSS) or open an example.** Say whether it is a piece of a page or a complete page.
2. **axe-core analyses it in your browser,** with the CSS applied so contrast can be measured. Nothing is sent to a server. No AI decides what is a problem.
3. **Problems come in priority order:** severity × number of places affected. The rule is shown above the list, and each problem shows its own calculation.
4. **Each problem has two layers.**
   - The first says, without jargon, how serious it is, who is affected and what happens to them.
   - The second, on request, has the rule, how to fix it with an example, the affected elements and a button that selects each one in your code.
5. **Fix the code and check again.** The before and after shows what was resolved, what is still there and what is new, with large counts and a bar for the places affected.

   ![Before and after: Resolved 2, Still there 3, New 0, and places affected going from 5 to 3](docs/images/before-after.png)

6. **Share the result.** Copy it as Markdown (for an issue, a pull request or a chat) or print it / save it as PDF. Both carry the notice that automated checks do not find every problem.

![One problem in two layers: severity, who is affected and what happens, then the technical details with how to fix, an example, the affected element and a Find in code button](docs/images/problem.png)

### Try it in a minute

1. Open the site.
2. Choose **Example: Product card** and press **Analyse**.
3. In the HTML, add `alt="Grey ceramic mug"` to the `<img>`, then press **Check again** (or Ctrl+Enter).

The before and after shows the image problem as resolved.

## Decisions

Each decision and its reasoning is in [DECISIONS.md](DECISIONS.md). The ones that shape the product most:

- **Everything runs in the browser.**
  - The site is a static export. Pasted code never leaves the visitor's machine.
  - There is no server, account or database.
  - It costs nothing to run.
- **Pasted code is untrusted, so it is isolated in three layers.**
  1. A sandboxed iframe with an opaque origin.
  2. A Content-Security-Policy that blocks every network request and only runs the analysis scripts.
  3. A sanitiser that removes scripts and event handlers.

  The first two are the real barrier; the third is best-effort. The end-to-end tests run 21 malicious inputs through the whole pipeline and check that nothing escapes.
- **Pieces of a page are not judged as whole pages.** Page-level rules (title, language, main area) are switched off for fragments and listed as "not evaluated", with the reason, instead of being reported as errors.
- **Priority is a formula anyone can check:** axe-core's severity (4 to 1) × number of affected elements.
- **The before and after only compares the same code.** If the new code shares less than half of its lines with the first version, it is treated as different code and a new comparison starts. Without this, pasting your own code after trying an example would report every problem as "new".
- **Plain-language explanations are written by hand, not generated.** There are explanations in English and Portuguese for the 26 most common rules. Other rules show axe-core's own description and a link to its documentation.
- **English at `/`, Portuguese at `/pt`.**
  - Each language is its own static page with the right `lang`, so screen readers use the right voice from the start.
  - Rule names come from axe-core's Portuguese locale. axe-core's per-element technical messages stay in English and are labelled as such.
- **The interface aims to meet WCAG 2.1 AA, and is tested for it.**
  - The tests run axe-core on Plainfix itself in light and dark themes and in both languages.
  - They also check keyboard use, visible focus, reduced motion and phone layouts.

## What was left out, and why

- **Analysing a URL.**
  - It would need a server to fetch and render other people's pages, which breaks the zero-cost and no-server design.
  - It would also raise questions about scraping and privacy.
  - It is the most likely next step, recorded in [DECISIONS.md](DECISIONS.md).
- **Running JavaScript.** Running pasted scripts safely is a much harder problem. Plainfix analyses markup and CSS only, and says so on screen.
- **Browser extension, login, history and shareable result links.** Each needs either a store review process or a server to keep data. Copy as Markdown and print cover sharing without one.

## Limitations

- **Automated checks find only part of the problems.** Zero violations does not mean a page is accessible; keyboard and screen reader testing are still needed. Plainfix says this next to every result and in every copy and printout.
- **Behaviour is not checked.** For example, whether a menu opens with the keyboard or whether focus stays inside a modal.
- **External files are not loaded,** for safety: images, fonts and stylesheets from other sites. Results that depend on them, such as contrast over a background image, may differ from the live page. Plainfix lists what was not loaded.
- **The analysis uses a fixed 1280×800 viewport.** Problems that only appear at other sizes are not found.
- **Some checks need a human,** for example text over an image. axe-core cannot decide these, so they are listed separately, not counted as problems.
- **The comparison is by rule, not by element.** It tells you whether a kind of problem is gone and how many places are still affected, not which exact element changed. Selectors shift as soon as code is edited, so element matching would mislabel fixes as new problems.
- **The automated browser tests run in Chromium.** Firefox and Safari have not been tested automatically.
- **No usability test with people has been done yet.** The interface was reviewed against usability heuristics and audited technically instead. A test script is ready in [docs/usability-test.md](docs/usability-test.md).

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
npm run typecheck
npm run lint
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright) against a fresh production build
```

`npm run dev` and `npm run build` first copy axe-core into `public/vendor/axe/`. That folder is generated and not committed.

- **Testing a deployed site:** to run the browser tests against it instead of a local build, set `PLAINFIX_BASE_URL`, for example `PLAINFIX_BASE_URL=https://plainfix-ten.vercel.app npm run test:e2e`.
- **No Chromium from Playwright:** on systems where Playwright cannot install its own Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a local Chromium binary.

No environment variables or keys are needed.

## Built with

- **App:** Next.js (static export), React, TypeScript and Tailwind CSS.
- **Analysis engine:** [axe-core](https://github.com/dequelabs/axe-core).
- **Tests:** Vitest and Playwright.
- **Hosting:** Vercel.

## Licence

MIT, see [LICENSE](LICENSE). axe-core is © Deque Systems, Inc., under the Mozilla Public License 2.0; it is copied unmodified into the built site, with its licence.
