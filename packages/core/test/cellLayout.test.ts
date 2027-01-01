import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  borderCells,
  type CellBorder,
  type Cells,
  type CellRange,
  changeDecimals,
  createWorkbook,
  editSheetStructure,
  formatCommaSeparated,
  formatValue,
  getCellStyle,
  getSheet,
  type NumberFormat,
  parseRange,
  type SearchQuery,
  searchTable,
  type Table,
  TableSession,
  updateSheet,
} from "../src/index.js";

const range = (text: string): CellRange => parseRange(text) ?? assert.fail(text);
const LINE: CellBorder = { line: "thin", color: "#000000" };
/** Sides with a line as letters, by cell. */
const sidesOf = (cells: Cells, row: number, column: number): string => {
  const { borderTop, borderRight, borderBottom, borderLeft } = getCellStyle(cells, row, column);
  return [borderTop && "t", borderRight && "r", borderBottom && "b", borderLeft && "l"].filter((side) => side !== null).join("");
};
const QUERY: SearchQuery = { text: "a.", isCaseSensitive: false, isWholeCell: false };

describe("borderCells", () => {
  const empty: Cells = { table: [], styles: [] };
  it("sets each line in both cells beside it", () => {
    const boxed = borderCells(empty, range("B2:C3"), "outside", LINE);
    assert.deepEqual([sidesOf(boxed, 1, 1), sidesOf(boxed, 2, 2), sidesOf(boxed, 0, 1), sidesOf(boxed, 2, 3)], ["tl", "rb", "b", "l"]);
    const inner = borderCells(empty, range("A1:B2"), "inside", LINE);
    assert.deepEqual([sidesOf(inner, 0, 0), sidesOf(inner, 1, 1), sidesOf(inner, 2, 0)], ["rb", "tl", ""]);
    assert.equal(sidesOf(borderCells(empty, range("A1:B2"), "bottom", LINE), 2, 1), "t");
  });
  it("removes lines from both", () => {
    const grid = borderCells(empty, range("A1:C3"), "all", LINE);
    const cleared = borderCells(grid, range("B2"), "all", null);
    assert.deepEqual([sidesOf(cleared, 1, 1), sidesOf(cleared, 0, 1), sidesOf(cleared, 1, 0)], ["", "trl", "tbl"]);
  });
});

describe("formatValue", () => {
  it("writes numbers and leaves text", () => {
    const write = (value: number | string | null, format: NumberFormat | null): string => formatValue(value, format);
    assert.equal(write(1234567.891, { kind: "number", decimals: 2, isGrouped: true }), "1,234,567.89");
    assert.equal(write(-1234.5, { kind: "currency", decimals: 0, symbol: "¥" }), "-¥1,235");
    assert.equal(write(0.1234, { kind: "percent", decimals: 1 }), "12.3%");
    assert.equal(write(1234, { kind: "scientific", decimals: 2 }), "1.23e+3");
    assert.equal(write("a", { kind: "percent", decimals: 1 }), "a");
    assert.equal(write(0.1, null), "0.1");
  });
  it("starts from the decimals of the value", () => {
    assert.deepEqual(changeDecimals(null, 1.25, 1), { kind: "number", decimals: 3, isGrouped: false });
    assert.deepEqual(changeDecimals({ kind: "percent", decimals: 0 }, 1, -1), { kind: "percent", decimals: 0 });
  });
});

describe("searchTable", () => {
  it("finds text as written", () => {
    const table: Table = [
      ["xA.", "ab"],
      ["a.", 1],
    ];
    assert.deepEqual(searchTable(table, QUERY), [
      { row: 0, column: 0 },
      { row: 1, column: 0 },
    ]);
    assert.equal(searchTable(table, { ...QUERY, isCaseSensitive: true }).length, 1);
    assert.equal(searchTable(table, { ...QUERY, isWholeCell: true }).length, 1);
    assert.equal(searchTable(table, { ...QUERY, text: "" }).length, 0);
  });
});

describe("TableSession layout", () => {
  const create = (table: Table): TableSession => new TableSession(createWorkbook("A", table));
  it("finds around the ends and replaces", () => {
    const session = create([
      ["a.1", "b"],
      ["a.2", "a.3"],
    ]);
    session.findNext(QUERY, -1);
    assert.deepEqual(session.getSnapshot().selection.anchor, { row: 1, column: 1 });
    session.replaceNext(QUERY, "$&");
    assert.deepEqual(session.getActiveSheet().table, [
      ["a.1", "b"],
      ["a.2", "$&3"],
    ]);
    session.replaceAll(QUERY, "");
    assert.deepEqual(session.getActiveSheet().table, [
      [1, "b"],
      [2, "$&3"],
    ]);
    session.undo();
    assert.equal(session.getActiveSheet().table[0]?.[0], "a.1");
    session.findNext({ ...QUERY, text: "none" });
    assert.deepEqual(session.getSnapshot().notice, { kind: "notFound" });
  });
  it("paints styles over cells", () => {
    const session = create([[1, 2]]);
    session.toggleStyle("bold");
    session.selectRange(range("A1:B1"));
    session.startPainting();
    session.goTo({ row: 2, column: 0 });
    session.paintStyles();
    assert.equal(getCellStyle(session.getActiveSheet(), 2, 0).bold, true);
    assert.equal(getCellStyle(session.getActiveSheet(), 2, 1).bold, false);
    assert.equal(session.getSnapshot().isPainting, false);
  });
  it("clears lines kept by neighbors too", () => {
    const session = create([[1, 2]]);
    session.drawBorders("all", LINE);
    session.clearFormat();
    assert.equal(sidesOf(session.getActiveSheet(), 0, 1), "");
  });
  it("keeps lines in place when sorting, and turns them when transposing", () => {
    const session = create([["a"], [2], [1]]);
    session.drawBorders("bottom", LINE);
    session.sort("ascending");
    assert.deepEqual(session.getActiveSheet().table, [["a"], [1], [2]]);
    assert.deepEqual([sidesOf(session.getActiveSheet(), 0, 0), sidesOf(session.getActiveSheet(), 2, 0)], ["b", ""]);
    session.selectRange(range("A1:A3"));
    session.transpose();
    assert.deepEqual([sidesOf(session.getActiveSheet(), 0, 0), sidesOf(session.getActiveSheet(), 0, 1)], ["r", "l"]);
  });
  it("wraps a cell entered in lines", () => {
    const session = create([]);
    session.startDraft("typing", "a\nb");
    session.commitDraft();
    assert.equal(session.getActiveStyle().isWrapped, true);
  });
  it("sets row heights and gives them up", () => {
    const session = create([[1]]);
    session.setRowHeights({ 3: 40 });
    assert.deepEqual(session.getActiveSheet().rowHeights, { 3: 40 });
    session.setRowHeights({ 3: null });
    assert.deepEqual(session.getActiveSheet().rowHeights, {});
  });
  it("moves heights and frozen rows with their rows", () => {
    const book = updateSheet(createWorkbook("A"), "sheet-1", { rowHeights: { 2: 40 }, frozenRowCount: 2 });
    const edit = (kind: "insert" | "delete", at: number): unknown => {
      const { rowHeights, frozenRowCount } = getSheet(editSheetStructure(book, "sheet-1", { kind, axis: "row", at, count: 1 }), "sheet-1");
      return [rowHeights, frozenRowCount];
    };
    assert.deepEqual(edit("insert", 0), [{ 3: 40 }, 3]);
    assert.deepEqual(edit("insert", 2), [{ 3: 40 }, 2]);
    assert.deepEqual(edit("delete", 1), [{ 1: 40 }, 1]);
  });
});

describe("formatCommaSeparated", () => {
  it("quotes what needs it and drops empty ends", () => {
    assert.equal(formatCommaSeparated([['a"b', "c,d", null], [1.5], []]), '"a""b","c,d"\r\n1.5,\r\n');
    assert.equal(formatCommaSeparated([]), "");
  });
});
