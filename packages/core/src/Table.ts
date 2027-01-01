import { type CellRange, normalizeRange } from "./CellRange.js";

/** Value of a cell; null when it is empty. */
export type CellValue = number | string | null;

/** Immutable rows of something cells have. Rows may differ in length; a cell outside them has null. */
export type Grid<T> = readonly (readonly (T | null)[])[];

/** Values of cells. */
export type Table = Grid<number | string>;

/** What a cell has, null outside the grid. */
export function getCell<T>(table: Grid<T>, row: number, column: number): T | null {
  return table[row]?.[column] ?? null;
}

/** Number of columns up to the longest row. */
export function countColumns<T>(table: Grid<T>): number {
  return table.reduce((longest, row) => Math.max(longest, row.length), 0);
}

/** Copy of the table with a block of values written from a cell, growing the table as needed. */
export function writeBlock<T>(table: Grid<T>, top: number, left: number, block: Grid<T>): Grid<T> {
  const rows = [...table];
  while (rows.length < top + block.length) {
    rows.push([]);
  }
  block.forEach((values, offset) => {
    const row = [...(rows[top + offset] ?? [])];
    while (row.length < left) {
      row.push(null);
    }
    row.splice(left, values.length, ...values);
    rows[top + offset] = row;
  });
  return rows;
}

/** Copy of the table with the cells of a range emptied. */
export function clearRange<T>(table: Grid<T>, range: CellRange): Grid<T> {
  const { top, left, bottom, right } = normalizeRange(range);
  return table.map((row, index) =>
    index < top || index > bottom ? row : row.map((value, column) => (column < left || column > right ? value : null)),
  );
}

/** Values of a range as rows of equal length. */
export function readRange<T>(table: Grid<T>, range: CellRange): Grid<T> {
  const { top, left, bottom, right } = normalizeRange(range);
  return Array.from({ length: bottom - top + 1 }, (_row, row) =>
    Array.from({ length: right - left + 1 }, (_column, column) => getCell(table, top + row, left + column)),
  );
}

/** Smallest range from the first cell that holds every value, or null when the table is empty. */
export function findUsedRange(table: Table): CellRange | null {
  let bottom = -1;
  let right = -1;
  table.forEach((row, index) => {
    const last = row.findLastIndex((value) => value !== null);
    if (last >= 0) {
      bottom = index;
      right = Math.max(right, last);
    }
  });
  return bottom < 0 ? null : { top: 0, left: 0, bottom, right };
}
