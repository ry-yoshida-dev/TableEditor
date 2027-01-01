import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { borderCells, type CellBorder, formatCells } from "@table-editor/core";

import { findBorderRuns } from "./borderLines.js";

const border: CellBorder = { line: "thin", color: "#000000" };

describe("findBorderRuns", () => {
  it("joins the sides of cells to long lines", () => {
    const range = { top: 1, left: 1, bottom: 2, right: 3 };
    const { styles } = borderCells({ table: [], styles: [] }, range, "outside", border);
    assert.deepEqual(findBorderRuns(styles, { top: 0, left: 0, bottom: 9, right: 9 }), [
      { axis: "column", at: 1, from: 1, to: 2, border },
      { axis: "column", at: 4, from: 1, to: 2, border },
      { axis: "row", at: 1, from: 1, to: 3, border },
      { axis: "row", at: 3, from: 1, to: 3, border },
    ]);
  });
  it("shows a line only one of the cells has", () => {
    const { styles } = formatCells({ table: [], styles: [] }, { top: 0, left: 0, bottom: 0, right: 0 }, { borderTop: border });
    assert.deepEqual(findBorderRuns(styles, { top: 0, left: 0, bottom: 0, right: 0 }), [{ axis: "row", at: 0, from: 0, to: 0, border }]);
  });
});
