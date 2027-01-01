import { formatColumn, formatRange, type SheetNameProblem, type TableNotice } from "@table-editor/core";

import type { EditorLabels } from "./EditorLabels.js";

const NAME_PROBLEMS: Readonly<Record<SheetNameProblem, string>> = {
  empty: "Enter a name",
  tooLong: "Use at most 31 characters",
  invalidCharacter: "\\ / ? * [ ] : cannot be used",
  taken: "Another sheet has this name",
};

/** Text of the editor in English. */
export const englishLabels: EditorLabels = {
  tableTools: "Table",
  formatTools: "Format",
  undo: "Undo",
  redo: "Redo",
  openFile: "Open an Excel, CSV or TSV file (or drop one)",
  insertRow: "Insert rows",
  insertColumn: "Insert columns",
  deleteRow: "Delete rows",
  deleteColumn: "Delete columns",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  transpose: "Swap rows and columns",
  cut: "Cut",
  copy: "Copy",
  clearValues: "Clear values",
  clearFormat: "Clear formatting",
  font: "Font",
  defaultFont: "Default",
  searchFonts: "Search fonts",
  noFonts: "No fonts found",
  addFont: "Add a font file…",
  fontGroups: { added: "Added", japanese: "Japanese", latin: "Latin" },
  fontSize: "Font size (pt)",
  fontSizes: "Font sizes",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  textColor: "Text color",
  automaticColor: "Automatic (black)",
  background: "Background color",
  noBackground: "No fill",
  otherColor: "Other color",
  alignments: { left: "Align left", center: "Center", right: "Align right" },
  verticalAlignments: { top: "Align top", middle: "Align middle", bottom: "Align bottom" },
  isWrapped: "Wrap text",
  merge: "Merge cells",
  merges: { center: "Merge and center", all: "Merge", rows: "Merge each row" },
  unmerge: "Split the cells",
  paintFormat: "Copy formatting to the cells selected next",
  borders: "Borders",
  borderPlacements: {
    all: "All borders",
    outside: "Outside borders",
    inside: "Inside borders",
    top: "Top border",
    bottom: "Bottom border",
    left: "Left border",
    right: "Right border",
  },
  noBorders: "No borders",
  borderLine: "Line",
  borderLines: { thin: "Thin", medium: "Medium", thick: "Thick", dashed: "Dashed", dotted: "Dotted", double: "Double" },
  borderColor: "Line color",
  numberFormat: "Number format",
  numberFormats: {
    general: "General",
    number: "Number",
    currency: "Currency",
    percent: "Percent",
    scientific: "Scientific",
    date: "Date",
    time: "Time",
  },
  moreDecimals: "More decimals",
  fewerDecimals: "Fewer decimals",
  rangeField: "Selected cells",
  valueField: "Cell value",
  selectAll: "Select all",
  fillHandle: "Drag to fill",
  cellMenu: "Cells",
  dropFile: "Drop to open",
  sheets: "Sheets",
  sheetList: "List of sheets",
  currentSheet: "Shown",
  newSheet: "New sheet",
  sheetName: (number) => `Sheet${number}`,
  sheetTabHint: "Double-click to rename / drag to reorder",
  renameSheet: "Rename",
  duplicateSheet: "Duplicate",
  moveLeft: "Move left",
  moveRight: "Move right",
  deleteSheet: "Delete",
  save: "Save a file",
  saveWorkbook: "Excel workbook (.xlsx), every sheet",
  saveSheet: "CSV, this sheet",
  workbookName: "Workbook",
  search: "Find and replace",
  searchText: "Find",
  replacement: "Replace with",
  isCaseSensitive: "Match case",
  isWholeCell: "Match the entire cell",
  previousMatch: "Previous",
  nextMatch: "Next",
  replaceNext: "Replace",
  replaceAll: "Replace all",
  close: "Close",
  matchCount: (position, count) => (position === null ? `${count} found` : `${position} of ${count}`),
  freeze: "Freeze rows and columns",
  freezeBeforeCell: "Above and left of the active cell",
  freezeFirstRow: "First row",
  freezeFirstColumn: "First column",
  unfreeze: "Unfreeze",
  mean: "Mean",
  count: "Count",
  sum: "Sum",
  cell: (address, text) => `Cell ${address} ${text}`,
  describeNotice,
};

function describeNotice(notice: TableNotice): string {
  switch (notice.kind) {
    case "copied":
      return `Copied ${formatRange(notice.range)}`;
    case "pasted":
      return `Pasted ${notice.rowCount} × ${notice.columnCount} cells`;
    case "structureEdited":
      return `${notice.edit.kind === "insert" ? "Inserted" : "Deleted"} ${notice.edit.count} ${notice.edit.axis}${notice.edit.count === 1 ? "" : "s"}`;
    case "filled":
      return "Filled the cells";
    case "transposed":
      return "Swapped rows and columns";
    case "sorted":
      return `Sorted rows ${notice.range.top + 1}–${notice.range.bottom + 1} by column ${formatColumn(notice.column)}, ${notice.direction}`;
    case "replaced":
      return `Replaced in ${notice.cellCount} cell${notice.cellCount === 1 ? "" : "s"}`;
    case "merged":
      return `Merged, dropping ${notice.droppedCount} value${notice.droppedCount === 1 ? "" : "s"} (Ctrl+Z to undo)`;
    case "mergedRefused":
      return "Merged cells cannot be sorted. Split them first";
    case "workbookOpened":
      return `Opened ${notice.sheetCount} sheet${notice.sheetCount === 1 ? "" : "s"} of ${notice.name}${notice.formulaCount === 0 ? "" : `. ${notice.formulaCount} formulas became their results`}`;
    case "fileRefused":
      return `${notice.name} could not be opened. Files with a password and .xls files cannot be read`;
    case "notFound":
      return "Nothing found";
    case "sheetDeleted":
      return `Deleted “${notice.name}” (Ctrl+Z to undo)`;
    case "fileOpened":
      return `Opened ${notice.name} in a new sheet (${notice.rowCount} rows)`;
    case "fontAdded":
      return `Added the font “${notice.name}”`;
    case "fontRefused":
      return `${notice.name} could not be read as a font`;
    case "sheetNameRefused":
      return NAME_PROBLEMS[notice.problem];
    case "rangeRefused":
      return "Enter cells such as B2 or B2:D5";
    case "fontSizeRefused":
      return "Enter a font size from 1 to 409";
    case "clipboardRefused":
      return "Could not copy. Use Ctrl+C instead";
  }
}
