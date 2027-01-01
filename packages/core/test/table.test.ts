import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clearRange,
  decodeTableFile,
  findUsedRange,
  formatColumn,
  formatRange,
  formatTabSeparated,
  parseCellText,
  parseRange,
  parseTableFile,
  parseTabSeparated,
  writeBlock,
} from "../src/index.js";

describe("cell ranges", () => {
  it("writes and reads columns beyond Z", () => {
    assert.deepEqual([0, 25, 26, 701, 702].map(formatColumn), ["A", "Z", "AA", "ZZ", "AAA"]);
    assert.deepEqual(parseRange("aa10"), { top: 9, left: 26, bottom: 9, right: 26 });
  });
  it("reads reversed, absolute and full-width ranges", () => {
    for (const text of ["B13:B2", "$B$2:$B$13", " Ｂ２：Ｂ１３ "]) {
      const range = parseRange(text);
      assert.ok(range);
      assert.equal(formatRange(range), "B2:B13");
    }
  });
  it("refuses other text", () => {
    for (const text of ["", "B", "2", "B0", "B2:", "B9999999", "B2;B3"]) {
      assert.equal(parseRange(text), null, text);
    }
  });
});

describe("cell text", () => {
  it("reads numbers", () => {
    assert.deepEqual(["12", "-1.5", "1,234", "1e3", ".5", "１２０", " 7 "].map(parseCellText), [12, -1.5, 1234, 1000, 0.5, 120, 7]);
  });
  it("keeps other text", () => {
    for (const text of ["007", "1,2", "e5", ".", "-", "2024-01-01", "0x10", "Infinity", "1e999"]) {
      assert.equal(parseCellText(text), text);
    }
    assert.equal(parseCellText("  "), null);
  });
});

describe("table", () => {
  it("grows when written beyond its end and leaves the original", () => {
    const table = [[1]];
    assert.deepEqual(writeBlock(table, 2, 1, [[5, 6]]), [[1], [], [null, 5, 6]]);
    assert.deepEqual(table, [[1]]);
  });
  it("clears a range and finds what is left", () => {
    const table = clearRange(
      [
        [1, 2],
        [3, 4],
      ],
      { top: 1, left: 1, bottom: 0, right: 1 },
    );
    assert.deepEqual(findUsedRange(table), { top: 0, left: 0, bottom: 1, right: 0 });
  });
});

describe("delimited text", () => {
  it("round-trips quotes, tabs and line breaks", () => {
    const cells = [
      ['a "b"', "x\ty"],
      ["line\nbreak", 3],
      [null, null],
    ];
    assert.deepEqual(parseTabSeparated(formatTabSeparated(cells)), cells);
  });
  it("reads CSV and TSV files, with a trailing line break", () => {
    assert.deepEqual(parseTableFile('a,"b,c"\r\n1,2\r\n'), [
      ["a", "b,c"],
      [1, 2],
    ]);
    assert.deepEqual(parseTableFile("a\tb\n1\t\n"), [
      ["a", "b"],
      [1, null],
    ]);
  });
  it("decodes UTF-8 with a byte order mark and Shift_JIS", () => {
    assert.equal(decodeTableFile(new Uint8Array([0xef, 0xbb, 0xbf, 0x61]).buffer), "a");
    assert.equal(decodeTableFile(new Uint8Array([0x93, 0xfa, 0x96, 0x7b]).buffer), "日本");
  });
});
