import { type CellRange, formatCell, getCell, type Sheet } from "@table-editor/core";
import { memo, type ReactElement } from "react";

import type { AxisMetrics } from "@/domain/AxisMetrics.js";
import { DEFAULT_ROW_HEIGHT } from "@/domain/rowHeights.js";

import { toCellCss } from "./toCellCss.js";

export interface GridCellsProps {
  readonly sheet: Sheet;
  /** Cells to draw. */
  readonly shown: CellRange;
  readonly rows: AxisMetrics;
  readonly columns: AxisMetrics;
}

/** Values of the cells in view. */
export const GridCells = memo(function GridCells({ sheet, shown, rows, columns }: GridCellsProps): ReactElement {
  const cells: ReactElement[] = [];
  for (let row = shown.top; row <= shown.bottom; row += 1) {
    const top = rows.startOf(row);
    const height = rows.sizeOf(row);
    for (let column = shown.left; column <= shown.right; column += 1) {
      const value = getCell(sheet.table, row, column);
      cells.push(
        <div
          // Keys by place in view let scrolling change the elements instead of replacing them.
          key={`${row - shown.top}:${column - shown.left}`}
          className={typeof value === "number" ? "te-cell te-number" : "te-cell"}
          style={{
            left: columns.startOf(column),
            top,
            width: columns.sizeOf(column),
            ...(height !== DEFAULT_ROW_HEIGHT && { height, lineHeight: `${height - 1}px` }),
            ...toCellCss(getCell(sheet.styles, row, column)),
          }}
        >
          {formatCell(value)}
        </div>,
      );
    }
  }
  return <>{cells}</>;
});
