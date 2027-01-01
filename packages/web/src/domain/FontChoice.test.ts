import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type FontChoice, searchFonts } from "./FontChoice.js";

describe("searchFonts", () => {
  it("finds fonts by either name in any case and width", () => {
    const fonts: readonly FontChoice[] = [
      { family: "MS PMincho", label: "ＭＳ Ｐ明朝", group: "japanese" },
      { family: "Arial", group: "latin" },
    ];
    const find = (text: string): readonly string[] => searchFonts(fonts, text).map((font) => font.family);
    assert.deepEqual(["明朝", "ms p", "ＡＲＩ", "", "none"].map(find), [
      ["MS PMincho"],
      ["MS PMincho"],
      ["Arial"],
      ["MS PMincho", "Arial"],
      [],
    ]);
  });
});
