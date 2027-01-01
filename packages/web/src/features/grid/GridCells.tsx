import { type CellRange, findMerge, formatValue, getCell, isOverlapping, type Sheet } from "@table-editor/core";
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
  const merges = sheet.merges.filter((merge) => isOverlapping(merge, shown));
  const renderCell = (key: string, { top, left, bottom, right }: CellRange): ReactElement => {
    const value = getCell(sheet.table, top, left);
    const style = getCell(sheet.styles, top, left);
    const text = formatValue(value, style?.numberFormat ?? null);
    const height = rows.startOf(bottom + 1) - rows.startOf(top);
    return (
      <div
        key={key}
        className={typeof value === "number" ? "te-cell te-number" : "te-cell"}
        style={{
          left: columns.startOf(left),
          top: rows.startOf(top),
          width: columns.startOf(right + 1) - columns.startOf(left),
          ...(height !== DEFAULT_ROW_HEIGHT && { height }),
          ...toCellCss(style),
        }}
      >
        {style?.isWrapped === true ? text : text.replaceAll("\n", " ")}
      </div>
    );
  };
  const cells: ReactElement[] = [];
  for (let row = shown.top; row <= shown.bottom; row += 1) {
    for (let column = shown.left; column <= shown.right; column += 1) {
      if (findMerge(merges, row, column) === null) {
        // Keys by place in view let scrolling change the elements instead of replacing them.
        cells.push(renderCell(`${row - shown.top}:${column - shown.left}`, { top: row, left: column, bottom: row, right: column }));
      }
    }
  }
  return (
    <>
      {cells}
      {merges.map((merge) => renderCell(`merged:${merge.top}:${merge.left}`, merge))}
    </>
  );
});
