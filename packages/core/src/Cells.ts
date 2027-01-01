import { type CellRange, normalizeRange } from "./CellRange.js";
import { type CellBorders, type CellStyle, changeCellStyle, DEFAULT_CELL_STYLE } from "./CellStyle.js";
import { type FillDirection, fillRange, repeatRange } from "./fillRange.js";
import { formatPlain } from "./numberFormat.js";
import { findSortedOrder, reorderRows, type SortDirection } from "./sortRows.js";
import { applyStructureEdit, type StructureEdit } from "./structureEdit.js";
import { clearRange, getCell, type Grid, readRange, type Table, writeBlock } from "./Table.js";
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

/** Values with dates as text, for what has no number formats, such as a CSV file. */
export function toPlainTable({ table, styles }: Cells): Table {
  return table.map((row, rowIndex) => {
    const isDated = styles[rowIndex]?.some((style) => style?.numberFormat?.kind === "date") ?? false;
    return isDated
      ? row.map((value, column) => {
          const format = getCell(styles, rowIndex, column)?.numberFormat ?? null;
          return typeof value === "number" && format?.kind === "date" ? formatPlain(value, format) : value;
        })
      : row;
  });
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

/**
 * Copy of the cells with the rows of a range sorted by one of its columns, see {@link findSortedOrder}.
 *
 * Borders stay where they are, as they frame the table and not its values.
 */
export function sortCells({ table, styles }: Cells, range: CellRange, column: number, direction: SortDirection): Cells {
  const order = findSortedOrder(table, range, column, direction);
  const within = normalizeRange(range);
  if (styles.length <= within.top) {
    return { table: reorderRows(table, range, order), styles };
  }
  const sorted = readRange(reorderRows(styles, range, order), within).map((row, rowOffset) =>
    row.map((style, columnOffset) =>
      withBorders(style, getCell(styles, within.top + rowOffset, within.left + columnOffset) ?? DEFAULT_CELL_STYLE),
    ),
  );
  return { table: reorderRows(table, range, order), styles: writeBlock(styles, within.top, within.left, sorted) };
}

/** Swap the rows and columns of a range, keeping its first cell in place. Cells it then covers are overwritten. */
export function transposeCells({ table, styles }: Cells, range: CellRange): TransposedCells {
  const turned = transposeRange(table, range);
  const turnedStyles = transposeRange(styles, range).grid;
  const block = readRange(turnedStyles, turned.range).map((row) => row.map((style) => style && withBorders(style, turnBorders(style))));
  const { top, left } = turned.range;
  return { cells: { table: turned.grid, styles: writeBlock(turnedStyles, top, left, block) }, range: turned.range };
}

/** Copy of the cells with rows or columns inserted or deleted. Inserted ones look like those before them. */
export function editCellsStructure({ table, styles }: Cells, edit: StructureEdit): Cells {
  return { table: applyStructureEdit(table, edit), styles: applyStructureEdit(styles, edit, "previous") };
}

function withBorders(style: CellStyle | null, { borderTop, borderRight, borderBottom, borderLeft }: CellBorders): CellStyle | null {
  return changeCellStyle(style, { borderTop, borderRight, borderBottom, borderLeft });
}

function turnBorders({ borderTop, borderRight, borderBottom, borderLeft }: CellBorders): CellBorders {
  return { borderTop: borderLeft, borderRight: borderBottom, borderBottom: borderRight, borderLeft: borderTop };
}
