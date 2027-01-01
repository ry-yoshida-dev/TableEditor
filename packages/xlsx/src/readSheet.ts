import {
  borderCells,
  type CellRange,
  type Cells,
  type CellStyle,
  type CellValue,
  clearHidden,
  parseRange,
  type SheetContent,
} from "@table-editor/core";

import type { StyleList } from "./readStyles.js";
import { toPixelHeight, toPixelWidth } from "./units.js";
import { findChild, listChildren, readFlag, readNumber, type XmlElement } from "./xml.js";

/** What the sheets of a file share. */
export interface SharedContent {
  readonly strings: readonly string[];
  readonly styles: StyleList;
  /** Days between the calendar of the file and the one from 1900. */
  readonly dateOffset: number;
  /** Pixels a digit of the default font is wide. */
  readonly digitWidth: number;
}

export interface ReadSheet {
  readonly content: SheetContent;
  readonly formulaCount: number;
}

interface SheetCells extends Cells {
  readonly formulaCount: number;
}

/** Width in digits of a column in a file that does not say it. */
const DEFAULT_WIDTH = 9.14;
const NO_CELLS: readonly never[] = [];

/** Sheet of a worksheet part. */
export function readSheet(name: string, sheet: XmlElement, shared: SharedContent): ReadSheet {
  const merges = listChildren(sheet, "mergeCells").flatMap(({ attributes }): readonly CellRange[] => {
    const range = parseRange(attributes["ref"] ?? "");
    return range === null || (range.top === range.bottom && range.left === range.right) ? [] : [range];
  });
  const rows = listChildren(sheet, "sheetData");
  const { table, styles, formulaCount } = readCells(rows, shared);
  const framed = merges.reduce<Cells>((cells, merge) => borderCells(cells, merge, "inside", null), { table, styles });
  const pane = findChild(findChild(findChild(sheet, "sheetViews"), "sheetView"), "pane");
  const isFrozen = pane?.attributes["state"]?.startsWith("frozen") ?? false;
  const columnCount = framed.table.reduce((count, row) => Math.max(count, row.length), 0);
  return {
    content: {
      name,
      table: clearHidden(framed.table, merges),
      styles: framed.styles,
      merges,
      columnWidths: readWidths(sheet, columnCount, shared.digitWidth),
      rowHeights: readHeights(rows),
      frozenRowCount: isFrozen ? (readNumber(pane, "ySplit") ?? 0) : 0,
      frozenColumnCount: isFrozen ? (readNumber(pane, "xSplit") ?? 0) : 0,
    },
    formulaCount,
  };
}

/** Text of an element with runs, leaving out the readings of Japanese words. */
export function readText(element: XmlElement | undefined): string {
  const runs = (element?.children ?? []).flatMap((child) =>
    child.name === "t" ? [child] : child.name === "r" ? child.children.filter(({ name }) => name === "t") : [],
  );
  return runs
    .map(({ text }) => text)
    .join("")
    .replace(/_x([\da-f]{4})_/gi, (_escape, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
    .replace(/\r\n?/g, "\n");
}

function readCells(rows: readonly XmlElement[], shared: SharedContent): SheetCells {
  const table: (readonly CellValue[])[] = [];
  const styles: (readonly (CellStyle | null)[])[] = [];
  let formulaCount = 0;
  let nextRow = 0;
  for (const element of rows) {
    const row = (readNumber(element, "r") ?? nextRow + 1) - 1;
    nextRow = row + 1;
    const values: CellValue[] = [];
    const rowStyles: (CellStyle | null)[] = [];
    for (const cell of element.children) {
      const column = parseRange(cell.attributes["r"] ?? "")?.left ?? values.length;
      const style = shared.styles[readNumber(cell, "s") ?? 0] ?? null;
      while (values.length < column) {
        values.push(null);
        rowStyles.push(null);
      }
      const isDated = style?.numberFormat?.kind === "date";
      const value = readValue(cell, shared.strings);
      values[column] = isDated && typeof value === "number" ? value + shared.dateOffset : value;
      rowStyles[column] = style;
      formulaCount += findChild(cell, "f") === undefined ? 0 : 1;
    }
    while (table.length < row) {
      table.push(NO_CELLS);
      styles.push(NO_CELLS);
    }
    table[row] = values;
    styles[row] = rowStyles.some((style) => style !== null) ? rowStyles : NO_CELLS;
  }
  return { table, styles, formulaCount };
}

function readValue(cell: XmlElement, strings: readonly string[]): CellValue {
  const text = findChild(cell, "v")?.text ?? "";
  switch (cell.attributes["t"]) {
    case "s":
      return strings[Number(text)] || null;
    case "inlineStr":
      return readText(findChild(cell, "is")) || null;
    case "b":
      return text === "" ? null : text === "1" ? "TRUE" : "FALSE";
    case "str":
    case "e":
    case "d":
      return text || null;
    default: {
      const number = text === "" ? Number.NaN : Number(text);
      return Number.isFinite(number) ? number : text || null;
    }
  }
}

function readWidths(sheet: XmlElement, columnCount: number, digitWidth: number): Readonly<Record<number, number>> {
  const defaultWidth = readNumber(findChild(sheet, "sheetFormatPr"), "defaultColWidth") ?? DEFAULT_WIDTH;
  const widths: Record<number, number> = {};
  for (let column = 0; column < columnCount; column += 1) {
    widths[column] = toPixelWidth(defaultWidth, digitWidth);
  }
  for (const element of listChildren(sheet, "cols")) {
    const width = readNumber(element, "width");
    const first = (readNumber(element, "min") ?? 1) - 1;
    // A width for the rest of the sheet goes up to the last column, which needs no entry for each.
    const last = Math.min((readNumber(element, "max") ?? first + 1) - 1, Math.max(columnCount - 1, first));
    for (let column = first; width !== null && column <= last; column += 1) {
      widths[column] = toPixelWidth(width, digitWidth);
    }
  }
  return widths;
}

function readHeights(rows: readonly XmlElement[]): Readonly<Record<number, number>> {
  return Object.fromEntries(
    rows.flatMap((row, index) => {
      const height = readNumber(row, "ht");
      return height !== null && readFlag(row, "customHeight") ? [[(readNumber(row, "r") ?? index + 1) - 1, toPixelHeight(height)]] : [];
    }),
  );
}
