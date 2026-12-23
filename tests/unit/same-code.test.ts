import { describe, expect, it } from "vitest";
import { isSameCode, looksLikeCompletePage, sharedLineRatio } from "@/lib/summary/same-code";

const card = `<article class="card">
  <img src="mug.png" width="280">
  <h3>Example mug</h3>
  <h6>Handmade</h6>
  <p class="price">$18.00</p>
  <div class="add" role="button" tabindex="0"></div>
</article>`;

describe("isSameCode", () => {
  it("treats fixes to the same code as the same code", () => {
    const fixed = card
      .replace('<img src="mug.png" width="280">', '<img src="mug.png" width="280" alt="Mug">')
      .replace("<h6>Handmade</h6>", "<h4>Handmade</h4>");
    expect(isSameCode(card, fixed)).toBe(true);
  });

  it("ignores indentation changes", () => {
    const reindented = card.replace(/^ {2}/gm, "\t\t");
    expect(sharedLineRatio(card, reindented)).toBe(1);
  });

  it("treats replaced code as different code", () => {
    const other = `<form>\n  <input type="email">\n  <button></button>\n  <p>Sign up</p>\n</form>`;
    expect(isSameCode(card, other)).toBe(false);
    expect(isSameCode(card, "<p>Hello</p>")).toBe(false);
  });

  it("keeps one-line snippets as the same code when edited", () => {
    expect(isSameCode('<img src="a.png">', '<img src="a.png" alt="A">')).toBe(true);
  });
});

describe("looksLikeCompletePage", () => {
  it("recognises complete documents", () => {
    expect(looksLikeCompletePage("<!DOCTYPE html><html><body></body></html>")).toBe(true);
    expect(looksLikeCompletePage('<html lang="en">')).toBe(true);
  });

  it("does not mistake pieces of a page for documents", () => {
    expect(looksLikeCompletePage(card)).toBe(false);
    expect(looksLikeCompletePage("<header><nav></nav></header>")).toBe(false);
    expect(looksLikeCompletePage("<bodyguard-card></bodyguard-card>")).toBe(false);
  });
});
