import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type CellRange, createWorkbook, formatRange, getCellStyle, parseRange, type Table, TableSession } from "../src/index.js";

const range = (text: string): CellRange => parseRange(text) ?? assert.fail(text);
const create = (table: Table, merged?: string): TableSession => {
  const session = new TableSession(createWorkbook("A", table));
  if (merged !== undefined) {
    session.selectRange(range(merged));
    session.mergeCells("all");
  }
  return session;
};
const mergesOf = (session: TableSession): readonly string[] => session.getActiveSheet().merges.map(formatRange);

describe("merged cells", () => {
  it("keep the first value and say how many were dropped", () => {
    const session = create([[null, 1, 2], [3]]);
    session.selectRange(range("A1:C2"));
    session.mergeCells("center");
    assert.deepEqual(session.getActiveSheet().table, [
      [1, null, null],
      [null, null, null],
    ]);
    assert.deepEqual(session.getSnapshot().notice, { kind: "merged", droppedCount: 2 });
    assert.equal(getCellStyle(session.getActiveSheet(), 1, 2).horizontalAlignment, "center");
    assert.equal(session.getAddress(), "A1");
    session.undo();
    assert.deepEqual(mergesOf(session), []);
  });
  it("are merged by row and split", () => {
    const session = create([
      [1, 2],
      [3, 4],
    ]);
    session.selectRange(range("A1:B2"));
    session.mergeCells("rows");
    assert.deepEqual(mergesOf(session), ["A1:B1", "A2:B2"]);
    session.unmergeCells();
    assert.deepEqual(mergesOf(session), []);
  });
  it("are selected, left and edited as one", () => {
    const session = create([], "B2:C3");
    session.goTo({ row: 2, column: 2 });
    assert.deepEqual(session.getActiveCell(), { row: 1, column: 1 });
    session.startDraft("typing", "x");
    session.commitDraft();
    assert.equal(session.getActiveSheet().table[1]?.[1], "x");
    session.moveBy(0, 1);
    assert.deepEqual(session.getActiveCell(), { row: 2, column: 3 });
    session.moveBy(0, -1);
    assert.equal(session.getAddress(), "B2");
    session.goTo({ row: 0, column: 2 });
    session.goTo({ row: 1, column: 2 }, true);
    assert.equal(session.getAddress(), "B1:C3");
  });
  it("move with rows and columns", () => {
    const session = create([], "B2:C3");
    session.selectRange(range("A1"));
    session.editStructure("insert", "row");
    assert.deepEqual(mergesOf(session), ["B3:C4"]);
    session.selectRange(range("A4:A4"));
    session.editStructure("delete", "row");
    assert.deepEqual(mergesOf(session), ["B3:C3"]);
  });
  it("are copied, cut and overwritten", () => {
    const session = create([["a", null, "b"]], "A1:B1");
    session.selectRange(range("A1:C1"));
    const text = session.copy();
    session.goTo({ row: 2, column: 1 });
    session.paste(text);
    assert.deepEqual(mergesOf(session), ["A1:B1", "B3:C3"]);
    session.selectRange(range("B3"));
    session.cut();
    assert.deepEqual(mergesOf(session), ["A1:B1"]);
    session.goTo({ row: 0, column: 0 });
    session.paste("one");
    assert.deepEqual(mergesOf(session), ["A1:B1"]);
    assert.deepEqual(session.getActiveSheet().table[0], ["one", null, "b"]);
    session.paste("1\t2");
    assert.deepEqual(mergesOf(session), []);
    assert.deepEqual(session.getActiveSheet().table[0], [1, 2, "b"]);
  });
  it("are repeated by filling and turned by transposing", () => {
    const session = create([["a"]], "A1:B1");
    session.fill("down", 2);
    assert.deepEqual(mergesOf(session), ["A1:B1", "A2:B2", "A3:B3"]);
    session.transpose();
    assert.deepEqual(mergesOf(session), ["A1:A2", "B1:B2", "C1:C2"]);
  });
  it("refuse sorting", () => {
    const session = create([[2], [1], [3]], "A2:A3");
    session.selectRange(range("A1:A3"));
    session.sort("ascending");
    assert.deepEqual(session.getSnapshot().notice, { kind: "mergedRefused" });
    assert.equal(session.getActiveSheet().table[0]?.[0], 2);
  });
  it("have no lines inside", () => {
    const session = create([], "A1:B2");
    session.drawBorders("all", { line: "thin", color: "#000000" });
    const { borderTop, borderRight, borderBottom } = getCellStyle(session.getActiveSheet(), 0, 0);
    assert.deepEqual([borderTop?.line, borderRight, borderBottom], ["thin", null, null]);
  });
});
