import { expect, test, type Page } from "@playwright/test";
import { ruleIds, waitForAnalysis } from "./helpers";

async function loadAndAnalyse(page: Page, exampleId: string) {
  await page.goto("/");
  await page.getByLabel("Load an example").selectOption(exampleId);
  await page.getByRole("button", { name: "Analyse" }).click();
  await waitForAnalysis(page);
}

test("shows problems in priority order with the criterion on screen", async ({ page }) => {
  await loadAndAnalyse(page, "product-card");
  await expect(page.getByTestId("criterion")).toContainText("severity × number of affected elements");

  const scores = await page
    .getByTestId("violations")
    .locator("article")
    .evaluateAll((els) => els.map((el) => Number(/Priority (\d+)/.exec(el.textContent ?? "")?.[1])));
  expect(scores.length).toBeGreaterThan(1);
  expect([...scores].sort((a, b) => b - a)).toEqual(scores);
  await expect(page.getByTestId("violations").locator("article").first()).toContainText("Start here");
});

test("explains each problem in two layers", async ({ page }) => {
  await loadAndAnalyse(page, "product-card");
  const card = page.locator('li[data-rule-id="image-alt"]');
  await expect(card.getByRole("heading", { name: "Image has no text alternative" })).toBeVisible();
  await expect(card).toContainText("Who is affected");
  // Layer 2 is collapsed until asked for.
  const details = card.getByText("Technical details and how to fix");
  await expect(card.getByRole("heading", { name: "How to fix" })).toBeHidden();
  await details.click();
  await expect(card.getByRole("heading", { name: "How to fix" })).toBeVisible();
  await expect(card.getByRole("link", { name: /axe-core documentation/ })).toHaveAttribute("href", /dequeuniversity\.com/);
});

test("selects the affected element in the editor", async ({ page }) => {
  await loadAndAnalyse(page, "product-card");
  const card = page.locator('li[data-rule-id="image-alt"]');
  await card.getByText("Technical details and how to fix").click();
  await card.getByRole("button", { name: "Find in code" }).click();
  const selected = await page.getByLabel("HTML", { exact: true }).evaluate((el: HTMLTextAreaElement) =>
    el.value.slice(el.selectionStart, el.selectionEnd),
  );
  expect(selected).toMatch(/^<img src="data:image\/svg\+xml/);
  await expect(page.getByLabel("HTML", { exact: true })).toBeFocused();
});

test("compares before and after: resolved, still there and new", async ({ page }) => {
  await loadAndAnalyse(page, "product-card");
  const before = await ruleIds(page, "violations");
  expect(before).toContain("image-alt");

  // Fix the image and introduce a new problem: a button with no name.
  const field = page.getByLabel("HTML", { exact: true });
  const code = await field.inputValue();
  await field.fill(
    code.replace('width="280" height="160">', 'width="280" height="160" alt="Grey ceramic mug">').replace(
      "</article>",
      "<button></button>\n</article>",
    ),
  );
  await page.getByRole("button", { name: "Check again" }).click();
  await waitForAnalysis(page);

  const comparison = page.getByTestId("comparison");
  await expect(comparison.getByRole("heading", { name: "Before and after" })).toBeFocused();
  await expect(page.getByTestId("resolved").locator('[data-rule-id="image-alt"]')).toBeVisible();
  await expect(page.getByTestId("resolved-count")).toHaveText("1");
  await expect(page.getByTestId("new").locator('[data-rule-id="button-name"]')).toBeVisible();
  await expect(page.getByTestId("remaining-count")).toHaveText(String(before.length - 1));

  // Starting over makes the latest result the new baseline.
  await page.getByRole("button", { name: "Use this result as the new starting point" }).click();
  await expect(page.getByTestId("comparison")).toHaveCount(0);
});

test("loading another example starts a fresh comparison", async ({ page }) => {
  await loadAndAnalyse(page, "product-card");
  await page.getByLabel("Load an example").selectOption("signup-form");
  await expect(page.getByTestId("results")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Analyse" })).toBeVisible();
});

test("fragment mode lists page-level checks as not evaluated", async ({ page }) => {
  await loadAndAnalyse(page, "signup-form");
  const notEvaluated = page.getByTestId("not-evaluated");
  await expect(notEvaluated).toContainText("document-title");
  await expect(notEvaluated).toContainText("Only applies to a complete page");
});

test("works in Portuguese at /pt", async ({ page }) => {
  await page.goto("/pt");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.getByLabel("Abrir um exemplo").selectOption("product-card");
  await page.getByRole("button", { name: "Analisar" }).click();
  await expect(page.getByTestId("status")).toContainText("Pronto.", { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Resultado", exact: true })).toBeVisible();
  await expect(page.locator('li[data-rule-id="image-alt"]')).toContainText("Imagem sem texto alternativo");
  await expect(page.getByTestId("criterion")).toContainText("gravidade × número de elementos afetados");
  // axe-core's own rule name is shown in Portuguese too (from its locale file).
  await page.locator('li[data-rule-id="image-alt"]').getByText("Detalhes técnicos e como corrigir").click();
  await expect(page.locator('li[data-rule-id="image-alt"]')).toContainText("Imagens devem ter texto alternativo");
});

test("the English page is served with lang=en before any script runs", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toMatch(/<html lang="en"/);
  const pt = await (await request.get("/pt")).text();
  expect(pt).toMatch(/<html lang="pt-BR"/);
});

test("switching language keeps the pasted code", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("HTML", { exact: true }).fill('<img src="data:,">');
  await page.getByLabel("A complete page").check();
  await page.getByRole("link", { name: "Ver em português" }).click();
  await expect(page).toHaveURL(/\/pt\/?$/);
  await expect(page.getByLabel("HTML", { exact: true })).toHaveValue('<img src="data:,">');
  await expect(page.getByLabel("Uma página completa")).toBeChecked();
  // Read once: a reload starts empty.
  await page.reload();
  await expect(page.getByLabel("HTML", { exact: true })).toHaveValue("");
});

test("shows how to start before the first analysis", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("empty-state")).toBeVisible();
  await expect(page.getByTestId("report-actions")).toHaveCount(0);
});

test("copies the result as Markdown with the limits notice and the before/after", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await loadAndAnalyse(page, "product-card");
  const field = page.getByLabel("HTML", { exact: true });
  await field.fill((await field.inputValue()).replace(/<img(?![^>]*alt=)/, '<img alt="Ceramic mug"'));
  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByTestId("comparison")).toBeVisible({ timeout: 30_000 });

  await page.getByRole("button", { name: "Copy as Markdown" }).click();
  await expect(page.getByTestId("copy-status")).toContainText("Copied");
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(markdown).toContain("# Plainfix accessibility report");
  expect(markdown).toContain("Zero violations does not mean a page is accessible");
  expect(markdown).toContain("## Before and after");
  expect(markdown).toContain("`image-alt`");
});

test("printing hides the editor and keeps the result and the notice", async ({ page }) => {
  await loadAndAnalyse(page, "signup-form");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByLabel("HTML", { exact: true })).toBeHidden();
  await expect(page.getByTestId("report-actions")).toBeHidden();
  await expect(page.getByTestId("results")).toBeVisible();
  await expect(page.getByText("Plainfix accessibility report")).toBeVisible();
  await expect(page.getByTestId("results")).toContainText("Zero violations does not mean a page is accessible");
});

test("unknown URLs get a 404 page with links to both languages", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Go to Plainfix" })).toBeVisible();
});
