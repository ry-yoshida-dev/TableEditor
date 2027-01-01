import { type CellValue, countColumns, formatColumn, formatRange, getCell, type Sheet } from "@table-editor/core";

import { measureDigit, toDigitWidth, toPointHeight } from "./units.js";
import { DEFAULT_FONT, type StyleSheet } from "./writeStyles.js";
import { escapeXml } from "./xml.js";

/** Sizes in pixels of columns and rows that were not given one. */
const DEFAULT_COLUMN_WIDTH = 92;
const DEFAULT_ROW_HEIGHT = 26;
const DEFAULT_DIGIT_WIDTH = measureDigit(DEFAULT_FONT.family);
/** Longest text Excel takes in a cell; a file with a longer one counts as broken. */
const LONGEST_TEXT = 32_767;
/** Characters an XML document cannot have. */
const CONTROL_PATTERN = /(?![\t\n])[\p{Cc}\ufffe\uffff]/gu;

/** XML of a worksheet. */
export function writeSheet(sheet: Sheet, styleSheet: StyleSheet, isActive: boolean): string {
  const { merges } = sheet;
  return [
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    `<sheetViews><sheetView${isActive ? ' tabSelected="1"' : ""} workbookViewId="0">${writePane(sheet)}</sheetView></sheetViews>`,
    `<sheetFormatPr defaultColWidth="${toDigitWidth(DEFAULT_COLUMN_WIDTH, DEFAULT_DIGIT_WIDTH)}" defaultRowHeight="${toPointHeight(DEFAULT_ROW_HEIGHT)}" customHeight="1"/>`,
    writeColumns(sheet),
    `<sheetData>${writeRows(sheet, styleSheet)}</sheetData>`,
    merges.length === 0
      ? ""
      : `<mergeCells count="${merges.length}">${merges.map((merge) => `<mergeCell ref="${formatRange(merge)}"/>`).join("")}</mergeCells>`,
    "</worksheet>",
  ].join("");
}

function writePane({ frozenRowCount, frozenColumnCount }: Sheet): string {
  if (frozenRowCount === 0 && frozenColumnCount === 0) {
    return "";
  }
  const pane = frozenRowCount === 0 ? "topRight" : frozenColumnCount === 0 ? "bottomLeft" : "bottomRight";
  const splits = [
    frozenColumnCount > 0 ? `xSplit="${frozenColumnCount}"` : "",
    frozenRowCount > 0 ? `ySplit="${frozenRowCount}"` : "",
    `topLeftCell="${formatColumn(frozenColumnCount)}${frozenRowCount + 1}"`,
  ];
  return `<pane ${splits.filter((split) => split !== "").join(" ")} activePane="${pane}" state="frozen"/><selection pane="${pane}"/>`;
}

function writeColumns({ columnWidths }: Sheet): string {
  const columns = Object.entries(columnWidths)
    .map(([column, width]) => [Number(column) + 1, toDigitWidth(width, DEFAULT_DIGIT_WIDTH)] as const)
    .sort(([a], [b]) => a - b)
    .map(([number, width]) => `<col min="${number}" max="${number}" width="${width}" customWidth="1"/>`);
  return columns.length === 0 ? "" : `<cols>${columns.join("")}</cols>`;
}

function writeRows({ table, styles, rowHeights }: Sheet, styleSheet: StyleSheet): string {
  const lastHeight = Math.max(-1, ...Object.keys(rowHeights).map(Number));
  const rowCount = Math.max(table.length, styles.length, lastHeight + 1);
  const columnCount = Math.max(countColumns(table), countColumns(styles));
  const letters = Array.from({ length: columnCount }, (_column, column) => formatColumn(column));
  const rows: string[] = [];
  for (let row = 0; row < rowCount; row += 1) {
    const cells = letters
      .map((letter, column) => {
        const value = getCell(table, row, column);
        const style = getCell(styles, row, column);
        return value === null && style === null ? "" : writeCell(`${letter}${row + 1}`, value, styleSheet.indexOf(style));
      })
      .join("");
    const height = rowHeights[row];
    if (cells !== "" || height !== undefined) {
      const size = height === undefined ? "" : ` ht="${toPointHeight(height)}" customHeight="1"`;
      rows.push(`<row r="${row + 1}"${size}>${cells}</row>`);
    }
  }
  return rows.join("");
}

function writeCell(address: string, value: CellValue, style: number): string {
  const start = `<c r="${address}"${style === 0 ? "" : ` s="${style}"`}`;
  switch (typeof value) {
    case "number":
      return `${start}><v>${value}</v></c>`;
    case "string":
      return `${start} t="inlineStr"><is><t xml:space="preserve">${escapeXml(escapeControls(value.slice(0, LONGEST_TEXT)))}</t></is></c>`;
    default:
      return `${start}/>`;
  }
}

/** Characters XML cannot hold are written as `_x0001_`, and so is the start of a text looking like that. */
function escapeControls(text: string): string {
  return text
    .replace(/_(?=x[\da-f]{4}_)/gi, "_x005F_")

    .replace(CONTROL_PATTERN, (character) => `_x${character.charCodeAt(0).toString(16).padStart(4, "0").toUpperCase()}_`);
}
