import { expect, test } from "@playwright/test";
import { examples } from "../../src/examples";
import { ruleIds, watchForEscapes } from "./helpers";

/** Each example's violations, as measured with axe-core 4.14.1. A change here means the examples or the engine changed. */
const EXPECTED_VIOLATIONS: Record<string, string[]> = {
  "signup-form": ["autocomplete-valid", "color-contrast", "label", "select-name"],
  "navigation-menu": ["aria-hidden-focus", "button-name", "link-name", "list"],
  "product-card": ["aria-command-name", "color-contrast", "heading-order", "image-alt", "role-img-alt"],
  "modal-dialog": ["aria-dialog-name", "aria-valid-attr-value", "button-name", "label", "tabindex"],
  "full-page": [
    "color-contrast",
    "document-title",
    "empty-heading",
    "html-has-lang",
    "image-alt",
    "landmark-one-main",
    "link-name",
    "meta-viewport",
    "region",
  ],
  // The study measured four categories (contrast, text alternatives, labels,
  // landmarks). Checking the whole page adds the missing level-one heading.
  "study-form-before": [
    "color-contrast",
    "image-alt",
    "label",
    "landmark-one-main",
    "page-has-heading-one",
    "region",
  ],
  "study-form-after": [],
};

test.describe("examples", () => {
  for (const example of examples) {
    test(`${example.id} runs and reports its intended problems`, async ({ page }, testInfo) => {
      await page.goto("/");
      const watch = await watchForEscapes(page);
      await page.getByLabel("Load an example").selectOption(example.id);
      await page.getByRole("button", { name: "Analyse" }).click();
      await expect(page.getByRole("status")).toContainText("Done:", { timeout: 30_000 });
      await watch.assertNothingEscaped();

      const violations = await ruleIds(page, "violations");
      const review = await ruleIds(page, "needs-review");
      await testInfo.attach("rules", {
        body: JSON.stringify({ violations, needsReview: review }, null, 2),
        contentType: "application/json",
      });
      console.log(`[${example.id}] violations=${violations.join(",") || "none"} review=${review.join(",") || "none"}`);

      const expected = EXPECTED_VIOLATIONS[example.id];
      if (expected) expect([...violations].sort()).toEqual(expected);
    });
  }
});
