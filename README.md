# Plainfix

Understand, fix and re-check accessibility issues in your HTML and CSS.

**Work in progress.** The full README (problem, audience, demo, decisions, limitations) comes with the first release. Decisions so far are in [DECISIONS.md](DECISIONS.md).

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (Vitest)
npm run test:e2e   # browser tests (Playwright), builds the static site first
```

On systems where Playwright cannot install its own Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a local Chromium binary.

## Licence

MIT. axe-core is © Deque Systems, under MPL-2.0.
