import { type CellRange, isInRange, normalizeRange } from "./CellRange.js";
import type { Cells } from "./Cells.js";
import { type CellBorder, type CellStyle, changeCellStyle } from "./CellStyle.js";
import { getCell, writeBlock } from "./Table.js";

/** Which lines of a range are drawn or removed. */
export type BorderPlacement = "all" | "outside" | "inside" | "top" | "bottom" | "left" | "right";

interface Side {
  readonly property: "borderTop" | "borderRight" | "borderBottom" | "borderLeft";
  readonly opposite: "borderTop" | "borderRight" | "borderBottom" | "borderLeft";
  readonly placement: BorderPlacement;
  readonly rows: number;
  readonly columns: number;
  /** Row or column of the range whose side is its outline. */
  readonly edge: keyof CellRange;
}

const SIDES: readonly Side[] = [
  { property: "borderTop", opposite: "borderBottom", placement: "top", rows: -1, columns: 0, edge: "top" },
  { property: "borderRight", opposite: "borderLeft", placement: "right", rows: 0, columns: 1, edge: "right" },
  { property: "borderBottom", opposite: "borderTop", placement: "bottom", rows: 1, columns: 0, edge: "bottom" },
  { property: "borderLeft", opposite: "borderRight", placement: "left", rows: 0, columns: -1, edge: "left" },
];

/**
 * Copy of the cells with lines of a range drawn, or removed with a null border.
 *
 * A line lies between two cells and is set in both, so that either shows it, also after the other is moved away.
 */
export function borderCells(cells: Cells, range: CellRange, placement: BorderPlacement, border: CellBorder | null): Cells {
  const within = normalizeRange(range);
  const isChosen = (row: number, column: number, side: Side): boolean => {
    if (!isInRange(within, row, column)) {
      return false;
    }
    const isOutline = (side.rows === 0 ? column : row) === within[side.edge];
    return (
      placement === "all" || (placement === "inside" ? !isOutline : isOutline && (placement === "outside" || placement === side.placement))
    );
  };
  const top = Math.max(within.top - 1, 0);
  const left = Math.max(within.left - 1, 0);
  const changedStyles = new Map<string, Map<CellStyle | null, CellStyle | null>>();
  const block = Array.from({ length: within.bottom + 2 - top }, (_row, rowOffset) =>
    Array.from({ length: within.right + 2 - left }, (_column, columnOffset) => {
      const row = top + rowOffset;
      const column = left + columnOffset;
      const style = getCell(cells.styles, row, column);
      const changed = SIDES.filter(
        (side) =>
          isChosen(row, column, side) ||
          SIDES.some((other) => other.property === side.opposite && isChosen(row + side.rows, column + side.columns, other)),
      );
      if (changed.length === 0) {
        return style;
      }
      const key = changed.map((side) => side.property).join();
      const known = changedStyles.get(key) ?? new Map<CellStyle | null, CellStyle | null>();
      changedStyles.set(key, known);
      const result = known.get(style);
      if (result !== undefined) {
        return result;
      }
      const created = changeCellStyle(style, Object.fromEntries(changed.map((side) => [side.property, border])));
      known.set(style, created);
      return created;
    }),
  );
  return { table: cells.table, styles: writeBlock(cells.styles, top, left, block) };
}
