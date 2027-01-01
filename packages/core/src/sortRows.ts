import { type CellRange, normalizeRange } from "./CellRange.js";
import { type CellValue, getCell, type Grid, readRange, type Table, writeBlock } from "./Table.js";

/** Direction of a sort. */
export type SortDirection = "ascending" | "descending";

/** Copy of the table with the rows of a range sorted by one of its columns, in the order of {@link findSortedOrder}. */
export function sortRows(table: Table, range: CellRange, column: number, direction: SortDirection): Table {
  return reorderRows(table, range, findSortedOrder(table, range, column, direction));
}

/** Copy of the grid with the rows of a range in another order, given as their present offsets in the range. */
export function reorderRows<T>(grid: Grid<T>, range: CellRange, order: readonly number[]): Grid<T> {
  const { top, left } = normalizeRange(range);
  const rows = readRange(grid, range);
  return writeBlock(
    grid,
    top,
    left,
    order.map((offset) => rows[offset] ?? []),
  );
}

/**
 * Offsets of the rows of a range in the order that sorts one of its columns.
 *
 * Numbers come before text, and empty cells last in either direction. Equal rows keep their order.
 */
export function findSortedOrder(table: Table, range: CellRange, column: number, direction: SortDirection): readonly number[] {
  const { top, bottom } = normalizeRange(range);
  const collator = new Intl.Collator("ja", { numeric: true });
  const sign = direction === "ascending" ? 1 : -1;
  const rows = Array.from({ length: bottom - top + 1 }, (_row, offset) => ({ offset, key: getCell(table, top + offset, column) }));
  rows.sort((a, b) => {
    if (a.key === null || b.key === null) {
      return Number(a.key === null) - Number(b.key === null);
    }
    return sign * compareValues(a.key, b.key, collator);
  });
  return rows.map((row) => row.offset);
}

function compareValues(a: NonNullable<CellValue>, b: NonNullable<CellValue>, collator: Intl.Collator): number {
  if (typeof a === "number") {
    return typeof b === "number" ? a - b : -1;
  }
  return typeof b === "number" ? 1 : collator.compare(a, b);
}
