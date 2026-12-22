import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { waitForAnalysis } from "./helpers";

/**
 * Plainfix checks its own interface with axe-core against WCAG 2.1 AA, in the
 * light and dark themes, in English and Portuguese, before and after an
 * analysis. Like any automated check this is a floor, not proof: keyboard and
 * screen reader passes are done by hand.
 */

async function scan(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    // The analysis sandbox is removed after each run, but exclude it in case a scan overlaps one.
    .exclude("iframe[data-plainfix-sandbox]")
    .analyze();
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(summary).toEqual([]);
}

async function withComparison(page: Page, path: string, exampleLabel: string, analyse: RegExp, recheck: RegExp) {
  await page.goto(path);
  await page.getByLabel(exampleLabel).selectOption("product-card");
  await page.getByRole("button", { name: analyse }).click();
  await expect(page.getByTestId("results")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: recheck }).click();
  await expect(page.getByTestId("comparison")).toBeVisible({ timeout: 30_000 });
  // Open every technical layer so its contents are scanned too.
  for (const summary of await page.locator("details > summary").all()) await summary.click();
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("empty page has no violations", async ({ page }) => {
      await page.goto("/");
      await scan(page);
    });

    test("results and before/after have no violations (English)", async ({ page }) => {
      await withComparison(page, "/", "Load an example", /^Analyse$/, /^Check again$/);
      await scan(page);
    });

    test("results and before/after have no violations (Portuguese)", async ({ page }) => {
      await withComparison(page, "/pt", "Abrir um exemplo", /^Analisar$/, /^Verificar de novo$/);
      await scan(page);
    });
  });
}

test("the skip link is the first stop and lands on the analysis", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to the analysis" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#analysis$/);
});

test("the whole loop works with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Load an example").focus();
  await page.keyboard.press("ArrowDown"); // first example
  await page.getByRole("button", { name: "Analyse" }).focus();
  await page.keyboard.press("Enter");
  await waitForAnalysis(page);
  // Focus moves to the results heading so the person lands on the new content.
  await expect(page.getByRole("heading", { name: "Results", level: 2 })).toBeFocused();
});

test("focus is visible on every control", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Load an example").selectOption("signup-form");
  await page.locator("body").focus();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return "left the page";
      const style = getComputedStyle(el);
      return `${style.outlineStyle} ${style.outlineWidth}`;
    });
    if (outline === "left the page") break;
    expect(outline, `tab stop ${i + 1}`).toMatch(/solid 3px|auto/);
  }
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the loading indicator does not spin", async ({ page }) => {
    await page.goto("/");
    const animation = await page.evaluate(() => {
      const el = document.createElement("span");
      el.className = "spinner";
      document.body.append(el);
      return getComputedStyle(el).animationName;
    });
    expect(animation).toBe("none");
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 375, height: 740 } });
  test("nothing overflows sideways on a phone", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Load an example").selectOption("full-page");
    await page.getByRole("button", { name: "Analyse" }).click();
    await waitForAnalysis(page);
    for (const summary of await page.locator("details > summary").all()) await summary.click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
