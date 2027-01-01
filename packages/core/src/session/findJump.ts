import { findUsedRange, getCell, type Table } from "../Table.js";
import type { CellPosition } from "./Selection.js";

/** Step between neighboring cells. */
export interface CellStep {
  readonly rows: -1 | 0 | 1;
  readonly columns: -1 | 0 | 1;
}

/** Cell Ctrl and an arrow key go to: the end of the run of filled cells, or else the next filled cell. */
export function findJump(table: Table, from: CellPosition, step: CellStep): CellPosition {
  const used = findUsedRange(table);
  const lastRow = Math.max(used?.bottom ?? 0, from.row);
  const lastColumn = Math.max(used?.right ?? 0, from.column);
  const advance = (cell: CellPosition): CellPosition => ({ row: cell.row + step.rows, column: cell.column + step.columns });
  const isInside = ({ row, column }: CellPosition): boolean => row >= 0 && column >= 0 && row <= lastRow && column <= lastColumn;
  const isFilled = ({ row, column }: CellPosition): boolean => getCell(table, row, column) !== null;
  const isInRun = isFilled(from) && isFilled(advance(from));
  let cell = from;
  for (let next = advance(from); isInside(next); next = advance(next)) {
    if (isInRun && !isFilled(next)) {
      break;
    }
    cell = next;
    if (!isInRun && isFilled(next)) {
      break;
    }
  }
  return cell;
}
