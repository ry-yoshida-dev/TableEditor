import { type Cells, countColumns, formatValue, getCell, getCellStyle } from "@table-editor/core";

import { DEFAULT_COLUMN_WIDTH, DEFAULT_FONT_SIZE } from "@/domain/cellDefaults.js";

const PADDING = 18;
const SMALLEST = 40;
const LARGEST = 400;

/** Width in pixels that shows every value of a column, within limits. */
export function measureColumnWidth(cells: Cells, column: number, defaultFont: string): number {
  const context = document.createElement("canvas").getContext("2d");
  if (context === null || column >= countColumns(cells.table)) {
    return DEFAULT_COLUMN_WIDTH;
  }
  const widest = cells.table.reduce((width, _row, row) => {
    const { italic, bold, fontSize, fontFamily, numberFormat } = getCellStyle(cells, row, column);
    const text = formatValue(getCell(cells.table, row, column), numberFormat);
    if (text === "") {
      return width;
    }
    const family = fontFamily === null ? defaultFont : `${JSON.stringify(fontFamily)}, ${defaultFont}`;
    context.font = `${italic ? "italic" : "normal"} ${bold ? "bold" : "normal"} ${fontSize ?? DEFAULT_FONT_SIZE}pt ${family}`;
    return Math.max(width, ...text.split("\n").map((line) => context.measureText(line).width));
  }, 0);
  return Math.round(Math.min(LARGEST, Math.max(SMALLEST, widest + PADDING)));
}
