import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatCells } from "@table-editor/core";

import { measureRowHeights } from "./rowHeights.js";

describe("measureRowHeights", () => {
  it("grows only the rows with a larger font", () => {
    const row = (top: number): { top: number; left: number; bottom: number; right: number } => ({ top, left: 0, bottom: top, right: 1 });
    const large = formatCells({ table: [], styles: [] }, row(2), { fontSize: 24 });
    const { styles } = formatCells(large, row(4), { fontSize: 8, bold: true });
    assert.deepEqual([...measureRowHeights(styles, [])], [[2, 52]]);
    assert.deepEqual([...measureRowHeights(styles, [{ top: 1, left: 0, bottom: 2, right: 1 }])], []);
  });
});
