import type { CellStyle, Grid } from "@table-editor/core";

import { DEFAULT_FONT_SIZE } from "./cellDefaults.js";

/** Height of a row in pixels when no font in it is larger than usual. */
export const DEFAULT_ROW_HEIGHT = 26;

/** Height in pixels a row cannot be made lower than. */
export const MINIMUM_ROW_HEIGHT = 10;

/** Height in pixels a row has beyond the lines of its text. */
export const ROW_PADDING = 4;

/** Heights in pixels of the rows whose largest font needs more than {@link DEFAULT_ROW_HEIGHT}. */
export function measureRowHeights(styles: Grid<CellStyle>): ReadonlyMap<number, number> {
  const heights = new Map<number, number>();
  styles.forEach((row, index) => {
    const size = row.reduce((largest, style) => Math.max(largest, style?.fontSize ?? 0), DEFAULT_FONT_SIZE);
    // A point is 4/3 pixels, and a line is half as high again as its font.
    const height = Math.ceil(size * 2) + ROW_PADDING;
    if (height > DEFAULT_ROW_HEIGHT) {
      heights.set(index, height);
    }
  });
  return heights;
}
