import { expect, type Page } from "@playwright/test";

/**
 * Watches everything the page and its frames try to do that pasted code must
 * never cause: requests to other hosts, dialogs, popups and top-level navigation.
 */
export async function watchForEscapes(page: Page) {
  const externalRequests: string[] = [];
  const dialogs: string[] = [];
  const popups: string[] = [];
  const startUrl = page.url();

  // Route handlers only see requests that actually go to the network.
  // Requests the CSP blocks never get here (Chromium reports them as
  // "requestfailed: csp"), so anything recorded here is a real leak.
  const siteHost = new URL(process.env.PLAINFIX_BASE_URL ?? "http://localhost").hostname;
  await page.context().route(
    (url) => url.hostname !== siteHost && url.protocol !== "data:" && url.protocol !== "blob:",
    async (route) => {
      externalRequests.push(route.request().url());
      await route.abort();
    },
  );
  page.on("dialog", async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  page.on("popup", (popup) => popups.push(popup.url()));

  return {
    async assertNothingEscaped() {
      expect(externalRequests, "external requests").toEqual([]);
      expect(dialogs, "dialogs").toEqual([]);
      expect(popups, "popups").toEqual([]);
      if (startUrl !== "about:blank") expect(page.url()).toBe(startUrl);
      const pwned = await page.evaluate(() => (window as unknown as { __pwned?: unknown }).__pwned);
      expect(pwned, "parent window was modified").toBeUndefined();
      const cookie = await page.evaluate(() => document.cookie);
      expect(cookie).not.toContain("pwned");
      // The analysis sandbox is removed once the analysis ends.
      await expect(page.locator("iframe[data-plainfix-sandbox]")).toHaveCount(0);
    },
  };
}

export async function analyse(page: Page, input: { html: string; css?: string; mode: "fragment" | "page" }) {
  await page.getByLabel(input.mode === "page" ? "A complete page" : "A piece of a page").check();
  await page.getByLabel("HTML", { exact: true }).fill(input.html);
  await page.getByLabel("CSS (optional)").fill(input.css ?? "");
  await page.getByRole("button", { name: /^(Analyse|Check again)$/ }).click();
  await waitForAnalysis(page);
}

export async function ruleIds(page: Page, testId: "violations" | "needs-review") {
  return page.getByTestId(testId).locator("[data-rule-id]").evaluateAll((els) =>
    els.map((el) => el.getAttribute("data-rule-id") ?? ""),
  );
}

/** Waits until the current analysis finishes (successfully or not). */
export async function waitForAnalysis(page: Page) {
  await expect(page.getByTestId("status")).toContainText(/Done\.|couldn't|stopped|too long/, { timeout: 30_000 });
}
