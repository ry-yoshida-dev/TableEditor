import { type CellRange, normalizeRange } from "../CellRange.js";
import type { Cells } from "../Cells.js";
import { countColumns } from "../Table.js";

/** One cell, counted from 0. */
export interface CellPosition {
  readonly row: number;
  readonly column: number;
}

/** Whether cells were selected themselves, or as whole rows or columns. */
export type SelectionSpan = "cells" | "rows" | "columns";

/** Selected cells. */
export interface Selection {
  /** The active cell, which is edited by typing. */
  readonly anchor: CellPosition;
  /** The corner that moves when the selection is extended. */
  readonly focus: CellPosition;
  readonly span: SelectionSpan;
}

/** Number of rows and columns shown, which go on beyond the cells in use. */
export interface GridSize {
  readonly rowCount: number;
  readonly columnCount: number;
}

/** Most rows a sheet has, the same as in Excel. */
export const MAXIMUM_ROW_COUNT = 1_048_576;

/** Most columns a sheet has, the same as in Excel. */
export const MAXIMUM_COLUMN_COUNT = 16_384;

const MINIMUM_ROW_COUNT = 200;
const MINIMUM_COLUMN_COUNT = 26;
const SPARE_ROW_COUNT = 50;
const SPARE_COLUMN_COUNT = 5;

/** Selection of one cell. */
export function selectCell(cell: CellPosition): Selection {
  return { anchor: cell, focus: cell, span: "cells" };
}

/** Selection of a range, with its first cell active. */
export function selectCells({ top, left, bottom, right }: CellRange): Selection {
  return { anchor: { row: top, column: left }, focus: { row: bottom, column: right }, span: "cells" };
}

/** Rows and columns to show so that the cells in use and the selection fit with room to go on. */
export function measureGrid({ table, styles }: Cells, { anchor, focus }: Selection): GridSize {
  const rowCount = Math.max(MINIMUM_ROW_COUNT, Math.max(table.length, styles.length) + SPARE_ROW_COUNT, anchor.row + 2, focus.row + 2);
  const columnCount = Math.max(
    MINIMUM_COLUMN_COUNT,
    Math.max(countColumns(table), countColumns(styles)) + SPARE_COLUMN_COUNT,
    anchor.column + 2,
    focus.column + 2,
  );
  return { rowCount: Math.min(rowCount, MAXIMUM_ROW_COUNT), columnCount: Math.min(columnCount, MAXIMUM_COLUMN_COUNT) };
}

/** Range of a selection; whole rows and columns reach the end of the grid. */
export function resolveSelection({ anchor, focus, span }: Selection, { rowCount, columnCount }: GridSize): CellRange {
  const range = normalizeRange({ top: anchor.row, left: anchor.column, bottom: focus.row, right: focus.column });
  switch (span) {
    case "cells":
      return range;
    case "rows":
      return { ...range, left: 0, right: columnCount - 1 };
    case "columns":
      return { ...range, top: 0, bottom: rowCount - 1 };
  }
}

/** Range of a selection with whole rows and columns cut to the cells in use. */
export function resolveUsedSelection(cells: Cells, selection: Selection): CellRange {
  return resolveSelection(selection, {
    rowCount: Math.max(cells.table.length, cells.styles.length, 1),
    columnCount: Math.max(countColumns(cells.table), countColumns(cells.styles), 1),
  });
}
