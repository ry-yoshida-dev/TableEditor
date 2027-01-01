import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type Cells,
  type CellRange,
  DEFAULT_CELL_STYLE,
  duplicateSheet,
  editSheetStructure,
  createWorkbook,
  fillCells,
  formatCells,
  getCellStyle,
  getSheet,
  parseRange,
  readCells,
  sortCells,
  transposeCells,
  updateSheet,
  writeCells,
} from "../src/index.js";

const range = (text: string): CellRange => parseRange(text) ?? assert.fail(text);
const CELLS: Cells = formatCells(
  {
    table: [
      [3, "c"],
      [1, "a"],
      [2, "b"],
    ],
    styles: [],
  },
  range("A1:B1"),
  { bold: true },
);
const listBold = (cells: Cells): string =>
  [0, 1, 2, 3, 4].map((row) => [0, 1, 2].map((column) => (getCellStyle(cells, row, column).bold ? "x" : ".")).join("")).join(" ");

describe("cells with styles", () => {
  it("changes only the given properties and removes what is back to the default", () => {
    const red = formatCells(CELLS, range("B1:B2"), { color: "#ff0000" });
    assert.deepEqual(getCellStyle(red, 0, 1), { ...DEFAULT_CELL_STYLE, bold: true, color: "#ff0000" });
    assert.deepEqual(getCellStyle(red, 1, 1), { ...DEFAULT_CELL_STYLE, color: "#ff0000" });
    assert.deepEqual(formatCells(red, range("A1:B2"), DEFAULT_CELL_STYLE).styles, [
      [null, null],
      [null, null],
    ]);
    assert.equal(red.table, CELLS.table);
  });
  it("shares one object between cells of one style", () => {
    const { styles } = formatCells(CELLS, range("A1:A3"), { italic: true });
    assert.equal(styles[1]?.[0], styles[2]?.[0]);
  });
  it("keeps a style with its value", () => {
    const sorted = sortCells(CELLS, range("A1:B3"), 0, "ascending");
    assert.deepEqual(sorted.table, [
      [1, "a"],
      [2, "b"],
      [3, "c"],
    ]);
    assert.equal(listBold(sorted), "... ... xx. ... ...");
    assert.equal(listBold(transposeCells(CELLS, range("A1:B3")).cells), "x.. x.. ... ... ...");
    assert.equal(listBold(writeCells(CELLS, 3, 1, readCells(CELLS, range("A1:B1")))), "xx. ... ... .xx ...");
    assert.equal(listBold(fillCells(CELLS, range("A1:A2"), "down", 3)), "xx. ... x.. ... x..");
  });
  it("replaces the styles it writes over", () => {
    assert.equal(listBold(writeCells(CELLS, 0, 0, readCells(CELLS, range("A2")))), ".x. ... ... ... ...");
  });
  it("gives inserted rows the look of the row above, without its values", () => {
    const book = updateSheet(createWorkbook("A"), "sheet-1", CELLS);
    const edited = getSheet(editSheetStructure(book, "sheet-1", { kind: "insert", axis: "column", at: 1, count: 1 }), "sheet-1");
    assert.equal(listBold(edited), "xxx ... ... ... ...");
    assert.deepEqual(edited.table[0], [3, null, "c"]);
    const first = getSheet(editSheetStructure(book, "sheet-1", { kind: "insert", axis: "row", at: 0, count: 1 }), "sheet-1");
    assert.equal(listBold(first), "... xx. ... ... ...");
    const copy = duplicateSheet(book, "sheet-1");
    assert.equal(listBold(getSheet(copy, copy.activeId)), listBold(CELLS));
  });
});
