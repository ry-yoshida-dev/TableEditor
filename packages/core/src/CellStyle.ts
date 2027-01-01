import { type CellRange, normalizeRange } from "./CellRange.js";
import type { Cells } from "./Cells.js";
import { getCell, readRange, writeBlock } from "./Table.js";

/** Side of a cell its text is at. */
export type HorizontalAlignment = "left" | "center" | "right";

/** How a cell looks. Null leaves the choice to the editor. */
export interface CellStyle {
  /** Name of a font family, without the fallbacks. */
  readonly fontFamily: string | null;
  /** Size in points. */
  readonly fontSize: number | null;
  readonly bold: boolean;
  readonly italic: boolean;
  readonly underline: boolean;
  readonly strikethrough: boolean;
  /** Color of the text, as `#rrggbb`. */
  readonly color: string | null;
  /** Color behind the text, as `#rrggbb`. */
  readonly background: string | null;
  /** Null puts numbers at the right and text at the left. */
  readonly horizontalAlignment: HorizontalAlignment | null;
}

/** Style of a cell that was never formatted. */
export const DEFAULT_CELL_STYLE: CellStyle = {
  fontFamily: null,
  fontSize: null,
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  color: null,
  background: null,
  horizontalAlignment: null,
};

/** Style of a cell. */
export function getCellStyle({ styles }: Pick<Cells, "styles">, row: number, column: number): CellStyle {
  return getCell(styles, row, column) ?? DEFAULT_CELL_STYLE;
}

/** Copy of the cells with some properties of the style changed in a range; {@link DEFAULT_CELL_STYLE} removes all formatting. */
export function formatCells(cells: Cells, range: CellRange, change: Partial<CellStyle>): Cells {
  const { top, left } = normalizeRange(range);
  // Cells of one style keep sharing one object, which a long column would otherwise hold thousands of times.
  const changedStyles = new Map<CellStyle | null, CellStyle | null>();
  const changeStyle = (style: CellStyle | null): CellStyle | null => {
    const known = changedStyles.get(style);
    if (known !== undefined) {
      return known;
    }
    const merged = { ...(style ?? DEFAULT_CELL_STYLE), ...change };
    const changed = isSameStyle(merged, DEFAULT_CELL_STYLE) ? null : merged;
    changedStyles.set(style, changed);
    return changed;
  };
  const block = readRange(cells.styles, range).map((row) => row.map(changeStyle));
  return { table: cells.table, styles: writeBlock(cells.styles, top, left, block) };
}

function isSameStyle(a: CellStyle, b: CellStyle): boolean {
  return (
    a.fontFamily === b.fontFamily &&
    a.fontSize === b.fontSize &&
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.strikethrough === b.strikethrough &&
    a.color === b.color &&
    a.background === b.background &&
    a.horizontalAlignment === b.horizontalAlignment
  );
}
