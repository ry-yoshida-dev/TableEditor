import { type CellRange, normalizeRange } from "./CellRange.js";
import { clearRange, type Grid, readRange, writeBlock } from "./Table.js";

/** Grid with a transposed range, and where its cells are now. */
export interface TransposedGrid<T> {
  readonly grid: Grid<T>;
  readonly range: CellRange;
}

/** Swap the rows and columns of a range, keeping its first cell in place. Cells it then covers are overwritten. */
export function transposeRange<T>(grid: Grid<T>, range: CellRange): TransposedGrid<T> {
  const { top, left } = normalizeRange(range);
  const cells = readRange(grid, range);
  const turned: Grid<T> = (cells[0] ?? []).map((_value, column) => cells.map((row) => row[column] ?? null));
  return {
    grid: writeBlock(clearRange(grid, range), top, left, turned),
    range: { top, left, bottom: top + turned.length - 1, right: left + cells.length - 1 },
  };
}
