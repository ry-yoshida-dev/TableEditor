import { type CellRange, normalizeRange } from "./CellRange.js";
import type { Cells } from "./Cells.js";
import { isSameNumberFormat, type NumberFormat } from "./numberFormat.js";
import { getCell, readRange, writeBlock } from "./Table.js";

/** Side of a cell its text is at. */
export type HorizontalAlignment = "left" | "center" | "right";

/** Height of a cell its text is at. */
export type VerticalAlignment = "top" | "middle" | "bottom";

/** Kind of line of a border. */
export type BorderLine = "thin" | "medium" | "thick" | "dashed" | "dotted" | "double";

/** Line along one side of a cell. */
export interface CellBorder {
  readonly line: BorderLine;
  /** Color, as `#rrggbb`. */
  readonly color: string;
}

/** Lines around a cell. The line between two cells is kept by both; see {@link borderCells}. */
export interface CellBorders {
  readonly borderTop: CellBorder | null;
  readonly borderRight: CellBorder | null;
  readonly borderBottom: CellBorder | null;
  readonly borderLeft: CellBorder | null;
}

/** How a cell looks. Null leaves the choice to the editor. */
export interface CellStyle extends CellBorders {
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
  /** Null puts text in the middle. */
  readonly verticalAlignment: VerticalAlignment | null;
  /** Whether long text goes on in further lines instead of being cut. */
  readonly isWrapped: boolean;
  /** How a number is written; null writes it as it is. */
  readonly numberFormat: NumberFormat | null;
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
  verticalAlignment: null,
  isWrapped: false,
  numberFormat: null,
  borderTop: null,
  borderRight: null,
  borderBottom: null,
  borderLeft: null,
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
    const changed = changeCellStyle(style, change);
    changedStyles.set(style, changed);
    return changed;
  };
  const block = readRange(cells.styles, range).map((row) => row.map(changeStyle));
  return { table: cells.table, styles: writeBlock(cells.styles, top, left, block) };
}

/** Style with some properties changed: the same object when it already has them, and null when nothing differs from the default. */
export function changeCellStyle(style: CellStyle | null, change: Partial<CellStyle>): CellStyle | null {
  const merged = { ...(style ?? DEFAULT_CELL_STYLE), ...change };
  if (isSameStyle(merged, DEFAULT_CELL_STYLE)) {
    return null;
  }
  return style !== null && isSameStyle(merged, style) ? style : merged;
}

/** Whether two styles look the same. */
export function isSameStyle(a: CellStyle, b: CellStyle): boolean {
  return (
    a.fontFamily === b.fontFamily &&
    a.fontSize === b.fontSize &&
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.strikethrough === b.strikethrough &&
    a.color === b.color &&
    a.background === b.background &&
    a.horizontalAlignment === b.horizontalAlignment &&
    a.verticalAlignment === b.verticalAlignment &&
    a.isWrapped === b.isWrapped &&
    isSameNumberFormat(a.numberFormat, b.numberFormat) &&
    isSameBorder(a.borderTop, b.borderTop) &&
    isSameBorder(a.borderRight, b.borderRight) &&
    isSameBorder(a.borderBottom, b.borderBottom) &&
    isSameBorder(a.borderLeft, b.borderLeft)
  );
}

function isSameBorder(a: CellBorder | null, b: CellBorder | null): boolean {
  return a?.line === b?.line && a?.color === b?.color;
}
