import { type CellRange, normalizeRange } from "./CellRange.js";
import type { CellStyle } from "./CellStyle.js";
import { type FillDirection, fillRange, repeatRange } from "./fillRange.js";
import { findSortedOrder, reorderRows, type SortDirection } from "./sortRows.js";
import { applyStructureEdit, type StructureEdit } from "./structureEdit.js";
import { clearRange, type Grid, readRange, type Table, writeBlock } from "./Table.js";
import { transposeRange } from "./transposeRange.js";

/**
 * Values of cells with their styles.
 *
 * The functions of this file change both together, so that a style stays with its value.
 */
export interface Cells {
  readonly table: Table;
  /** Styles by row and column; null for a cell that was never formatted. */
  readonly styles: Grid<CellStyle>;
}

/** Cells with a transposed range, and where its cells are now. */
export interface TransposedCells {
  readonly cells: Cells;
  readonly range: CellRange;
}

/** Cells of a range, to be written elsewhere. */
export function readCells({ table, styles }: Cells, range: CellRange): Cells {
  return { table: readRange(table, range), styles: readRange(styles, range) };
}

/** Copy of the cells with others written from a cell, replacing the styles there. */
export function writeCells({ table, styles }: Cells, top: number, left: number, block: Cells): Cells {
  return { table: writeBlock(table, top, left, block.table), styles: writeBlock(styles, top, left, block.styles) };
}

/** Copy of the cells with the values and styles of a range removed. */
export function clearCells({ table, styles }: Cells, range: CellRange): Cells {
  return { table: clearRange(table, range), styles: clearRange(styles, range) };
}

/** Copy of the cells with the values of a range continued, see {@link fillRange}, and its styles repeated. */
export function fillCells({ table, styles }: Cells, source: CellRange, direction: FillDirection, count: number): Cells {
  return { table: fillRange(table, source, direction, count), styles: repeatRange(styles, source, direction, count) };
}

/** Copy of the cells with the rows of a range sorted by one of its columns, see {@link findSortedOrder}. */
export function sortCells({ table, styles }: Cells, range: CellRange, column: number, direction: SortDirection): Cells {
  const order = findSortedOrder(table, range, column, direction);
  const isFormatted = styles.length > normalizeRange(range).top;
  return { table: reorderRows(table, range, order), styles: isFormatted ? reorderRows(styles, range, order) : styles };
}

/** Swap the rows and columns of a range, keeping its first cell in place. Cells it then covers are overwritten. */
export function transposeCells({ table, styles }: Cells, range: CellRange): TransposedCells {
  const turned = transposeRange(table, range);
  return { cells: { table: turned.grid, styles: transposeRange(styles, range).grid }, range: turned.range };
}

/** Copy of the cells with rows or columns inserted or deleted. Inserted ones look like those before them. */
export function editCellsStructure({ table, styles }: Cells, edit: StructureEdit): Cells {
  return { table: applyStructureEdit(table, edit), styles: applyStructureEdit(styles, edit, "previous") };
}
