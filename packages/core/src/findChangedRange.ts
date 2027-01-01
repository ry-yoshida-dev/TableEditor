import type { CellRange } from "./CellRange.js";
import type { Cells } from "./Cells.js";
import { getCell, type Grid } from "./Table.js";

/** Smallest range holding every cell whose value or style differs, or null when none does. */
export function findChangedRange(before: Cells, after: Cells): CellRange | null {
  return joinRanges(compareGrids(before.table, after.table), compareGrids(before.styles, after.styles));
}

function compareGrids<T>(before: Grid<T>, after: Grid<T>): CellRange | null {
  let changed: CellRange | null = null;
  const rowCount = before === after ? 0 : Math.max(before.length, after.length);
  for (let row = 0; row < rowCount; row += 1) {
    const length = before[row] === after[row] ? 0 : Math.max(before[row]?.length ?? 0, after[row]?.length ?? 0);
    for (let column = 0; column < length; column += 1) {
      if (getCell(before, row, column) !== getCell(after, row, column)) {
        changed = joinRanges(changed, { top: row, left: column, bottom: row, right: column });
      }
    }
  }
  return changed;
}

function joinRanges(a: CellRange | null, b: CellRange | null): CellRange | null {
  if (a === null || b === null) {
    return a ?? b;
  }
  return {
    top: Math.min(a.top, b.top),
    left: Math.min(a.left, b.left),
    bottom: Math.max(a.bottom, b.bottom),
    right: Math.max(a.right, b.right),
  };
}
