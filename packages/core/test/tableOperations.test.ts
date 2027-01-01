import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  applyStructureEdit,
  fillRange,
  formatRange,
  moveRange,
  parseRange,
  sortRows,
  type StructureEdit,
  type Table,
  transposeRange,
} from "../src/index.js";

const TABLE: Table = [["a", "b"], [1, 2], [3]];

function move(text: string, kind: StructureEdit["kind"], axis: StructureEdit["axis"], at: number, count: number): string | null {
  const range = parseRange(text);
  assert.ok(range);
  const moved = moveRange(range, { kind, axis, at, count });
  return moved && formatRange(moved);
}

describe("applyStructureEdit", () => {
  it("inserts and deletes rows and columns", () => {
    assert.deepEqual(applyStructureEdit(TABLE, { kind: "insert", axis: "row", at: 1, count: 1 }), [["a", "b"], [], [1, 2], [3]]);
    assert.deepEqual(applyStructureEdit(TABLE, { kind: "delete", axis: "row", at: 1, count: 9 }), [["a", "b"]]);
    assert.deepEqual(applyStructureEdit(TABLE, { kind: "insert", axis: "column", at: 1, count: 1 }), [["a", null, "b"], [1, null, 2], [3]]);
    assert.deepEqual(applyStructureEdit(TABLE, { kind: "delete", axis: "column", at: 0, count: 1 }), [["b"], [2], []]);
  });
});

describe("moveRange", () => {
  it("follows insertions", () => {
    assert.equal(move("B2:B4", "insert", "row", 0, 2), "B4:B6");
    assert.equal(move("B2:B4", "insert", "row", 1, 1), "B3:B5");
    assert.equal(move("B2:B4", "insert", "row", 2, 1), "B2:B5");
    assert.equal(move("B2:B4", "insert", "row", 4, 1), "B2:B4");
    assert.equal(move("B2:B4", "insert", "column", 0, 1), "C2:C4");
  });
  it("follows deletions", () => {
    assert.equal(move("B2:B4", "delete", "row", 0, 1), "B1:B3");
    assert.equal(move("B2:B4", "delete", "row", 2, 1), "B2:B3");
    assert.equal(move("B2:B4", "delete", "row", 0, 2), "B1:B2");
    assert.equal(move("B2:B4", "delete", "row", 3, 9), "B2:B3");
    assert.equal(move("B2:B4", "delete", "row", 1, 3), null);
    assert.equal(move("B2:B4", "delete", "column", 1, 1), null);
  });
});

describe("transposeRange", () => {
  it("swaps rows and columns in place", () => {
    const { grid, range } = transposeRange<number | string>(
      [
        ["月", 1, 2],
        ["本店", 120, 115],
      ],
      { top: 0, left: 0, bottom: 1, right: 2 },
    );
    assert.deepEqual(grid, [
      ["月", "本店", null],
      [1, 120, null],
      [2, 115],
    ]);
    assert.equal(formatRange(range), "A1:B3");
  });
});

describe("sortRows", () => {
  const table = [
    ["b", 1],
    [10, 2],
    [null, 3],
    [9, 4],
    ["a", 5],
  ];
  const range = { top: 0, left: 0, bottom: 4, right: 1 };
  it("keeps rows together and empty cells last", () => {
    const order = (direction: "ascending" | "descending"): unknown[] => sortRows(table, range, 0, direction).map((row) => row[1]);
    assert.deepEqual(order("ascending"), [4, 2, 5, 1, 3]);
    assert.deepEqual(order("descending"), [1, 5, 2, 4, 3]);
  });
});

describe("fillRange", () => {
  const fill = (values: readonly (number | string)[], count: number): unknown[] =>
    fillRange([values], { top: 0, left: 0, bottom: 0, right: values.length - 1 }, "right", count)[0]?.slice(values.length) ?? [];
  it("continues numbers and counted names, and repeats the rest", () => {
    assert.deepEqual(fill([0.1, 0.2], 2), [0.3, 0.4]);
    assert.deepEqual(fill([5], 2), [5, 5]);
    assert.deepEqual(fill([1, 2, 4], 2), [1, 2]);
    assert.deepEqual(fill(["1月"], 2), ["2月", "3月"]);
    assert.deepEqual(fill(["Q1", "Q2"], 3), ["Q3", "Q4", "Q5"]);
    assert.deepEqual(fill(["a", "b"], 3), ["a", "b", "a"]);
    assert.deepEqual(fill(["2024-01-01"], 1), ["2024-01-01"]);
  });
  it("fills down", () => {
    assert.deepEqual(
      fillRange(
        [
          [1, "a"],
          [2, "b"],
        ],
        { top: 0, left: 0, bottom: 1, right: 1 },
        "down",
        1,
      )[2],
      [3, "a"],
    );
  });
});
