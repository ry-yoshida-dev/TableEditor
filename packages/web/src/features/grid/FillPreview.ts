import type { CellPosition, CellRange, FillDirection } from "@table-editor/core";

/** Where dragging the fill handle would continue the selection to. */
export interface FillPreview {
  readonly direction: FillDirection;
  readonly count: number;
}

/** Continuation reaching a cell, in the direction it is farther in, or null inside the source. */
export function planFill(source: CellRange, cell: CellPosition): FillPreview | null {
  const down = cell.row - source.bottom;
  const right = cell.column - source.right;
  if (Math.max(down, right) <= 0) {
    return null;
  }
  return down >= right ? { direction: "down", count: down } : { direction: "right", count: right };
}

/** Cells a continuation would fill. */
export function findFilledRange(source: CellRange, { direction, count }: FillPreview): CellRange {
  switch (direction) {
    case "down":
      return { ...source, top: source.bottom + 1, bottom: source.bottom + count };
    case "right":
      return { ...source, left: source.right + 1, right: source.right + count };
  }
}
