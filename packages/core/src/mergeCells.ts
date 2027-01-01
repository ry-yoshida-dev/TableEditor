import { borderCells } from "./borderCells.js";
import type { CellRange } from "./CellRange.js";
import type { Cells } from "./Cells.js";
import { type CellStyle, changeCellStyle, DEFAULT_CELL_STYLE } from "./CellStyle.js";
import { getCell, readRange, writeBlock } from "./Table.js";

/** Copy of the cells made ready for showing a range as one cell: its first value and the style of its first cell remain. */
export function joinCells(cells: Cells, range: CellRange, change: Partial<CellStyle> = {}): Cells {
  const { top, left } = range;
  const value =
    readRange(cells.table, range)
      .flat()
      .find((one) => one !== null) ?? null;
  const first = changeCellStyle(getCell(cells.styles, top, left), change);
  const styles = readRange(cells.styles, range).map((row) =>
    row.map((style) => {
      const { borderTop, borderRight, borderBottom, borderLeft } = style ?? DEFAULT_CELL_STYLE;
      return changeCellStyle(first, { borderTop, borderRight, borderBottom, borderLeft });
    }),
  );
  const table = styles.map((row, rowOffset) => row.map((_style, columnOffset) => (rowOffset + columnOffset === 0 ? value : null)));
  const joined: Cells = { table: writeBlock(cells.table, top, left, table), styles: writeBlock(cells.styles, top, left, styles) };
  return borderCells(joined, range, "inside", null);
}
