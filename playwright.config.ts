import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;

// Set PLAINFIX_BASE_URL to run the suite against a deployed site instead of a local build.
const remoteBaseURL = process.env.PLAINFIX_BASE_URL || undefined;

// Playwright's own Chromium is used by default. On systems Playwright does not
// support, point PLAYWRIGHT_CHROMIUM_EXECUTABLE at a local Chromium build.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: remoteBaseURL ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } },
    },
  ],
  webServer: remoteBaseURL
    ? undefined
    : {
        command: `npm run build && node scripts/serve-static.mjs out ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
