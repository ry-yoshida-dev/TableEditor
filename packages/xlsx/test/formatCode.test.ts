import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { NumberFormat } from "@table-editor/core";

import { readNumberFormat, writeFormatCode } from "../src/formatCode.js";

const read = (code: string): NumberFormat | null => readNumberFormat(200, code);

describe("format codes", () => {
  it("are read as Excel writes them", () => {
    assert.equal(read("General"), null);
    assert.equal(read("@"), null);
    assert.deepEqual(read("#,##0.0_);[Red]\\(#,##0.0\\)"), { kind: "number", decimals: 1, isGrouped: true });
    assert.deepEqual(read("[$¥-411]#,##0;[$¥-411]-#,##0"), { kind: "currency", decimals: 0, symbol: "¥" });
    assert.deepEqual(read('_ "¥"* #,##0.00_ ;_ "¥"* \\-#,##0.00_ '), { kind: "currency", decimals: 2, symbol: "¥" });
    assert.deepEqual(read("0.0%"), { kind: "percent", decimals: 1 });
    assert.deepEqual(read("0.00E+00"), { kind: "scientific", decimals: 2 });
    assert.deepEqual(read('[$-411]yyyy"年"m"月"d"日";@'), { kind: "date", pattern: 'yyyy"年"m"月"d"日"' });
    assert.deepEqual(read("[h]:mm"), { kind: "date", pattern: "[h]:mm" });
    assert.deepEqual(readNumberFormat(14, undefined), { kind: "date", pattern: "yyyy/m/d" });
    assert.deepEqual(read('#,##0"円"'), { kind: "number", decimals: 0, isGrouped: true });
  });
  it("are written so that they are read the same", () => {
    const formats: readonly NumberFormat[] = [
      { kind: "number", decimals: 2, isGrouped: true },
      { kind: "number", decimals: 0, isGrouped: false },
      { kind: "currency", decimals: 2, symbol: "$" },
      { kind: "percent", decimals: 1 },
      { kind: "scientific", decimals: 3 },
      { kind: "date", pattern: "yyyy/m/d h:mm" },
    ];
    for (const format of formats) {
      assert.deepEqual(read(writeFormatCode(format)), format);
    }
  });
});
