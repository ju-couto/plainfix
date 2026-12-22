import { describe, expect, it } from "vitest";
import { en } from "@/content/explanations/en";
import { ptBR } from "@/content/explanations/pt-BR";
import { messages } from "@/i18n/messages";

/** Rules the bundled examples trigger: each must have a plain-language explanation. */
const EXAMPLE_RULES = [
  "autocomplete-valid",
  "color-contrast",
  "label",
  "select-name",
  "aria-hidden-focus",
  "button-name",
  "link-name",
  "list",
  "aria-command-name",
  "heading-order",
  "image-alt",
  "role-img-alt",
  "aria-dialog-name",
  "aria-valid-attr-value",
  "tabindex",
  "document-title",
  "empty-heading",
  "html-has-lang",
  "landmark-one-main",
  "meta-viewport",
  "region",
  "page-has-heading-one",
];

describe("explanations", () => {
  it("cover every rule the examples trigger", () => {
    for (const id of EXAMPLE_RULES) expect(en[id], id).toBeDefined();
  });

  it("exist in both languages for the same rules", () => {
    expect(Object.keys(ptBR).sort()).toEqual(Object.keys(en).sort());
  });

  it.each(Object.entries({ en, "pt-BR": ptBR }))("are complete in %s", (_, set) => {
    for (const [id, e] of Object.entries(set)) {
      expect(e.title.trim(), `${id}.title`).not.toBe("");
      expect(e.who.trim(), `${id}.who`).not.toBe("");
      expect(e.impact.trim(), `${id}.impact`).not.toBe("");
      expect(e.fix.length, `${id}.fix`).toBeGreaterThan(0);
    }
  });

  it("keep layer 1 free of code", () => {
    for (const set of [en, ptBR]) {
      for (const [id, e] of Object.entries(set)) {
        for (const text of [e.title, e.who, e.impact]) expect(text, id).not.toMatch(/[<>`]|aria-|wcag/i);
      }
    }
  });
});

describe("messages", () => {
  it("have the same keys in every language", () => {
    const keys = (o: object, prefix = ""): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === "object" && v !== null ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      );
    expect(keys(messages["pt-BR"]).sort()).toEqual(keys(messages.en).sort());
  });
});
