import { formatCell, parseCellText } from "./cellText.js";
import { findUsedRange, readRange, type Table } from "./Table.js";

/** Cells of tab-separated text, as spreadsheets put it on the clipboard. */
export function parseTabSeparated(text: string): Table {
  return parseDelimited(text, "\t");
}

/** Cells of a CSV or TSV file, told apart by which delimiter its first line holds. */
export function parseTableFile(text: string): Table {
  const firstLine = /^[^\r\n]*/.exec(text)?.[0] ?? "";
  return parseDelimited(text, firstLine.includes("\t") ? "\t" : ",");
}

/** Tab-separated text of cells, which spreadsheets paste as cells. */
export function formatTabSeparated(cells: Table): string {
  return formatDelimited(cells, "\t");
}

/** Text of a CSV file, without the empty rows and columns after the last value. */
export function formatCommaSeparated(table: Table): string {
  const used = findUsedRange(table);
  return used === null ? "" : `${formatDelimited(readRange(table, used), ",")}\r\n`;
}

/** Text of a table file, which Japanese Excel writes in Shift_JIS unless told to use UTF-8. */
export function decodeTableFile(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (error) {
    if (error instanceof TypeError) {
      return new TextDecoder("shift_jis").decode(bytes);
    }
    throw error;
  }
}

function formatDelimited(cells: Table, delimiter: string): string {
  const quote = (text: string): string => (text.includes(delimiter) || /[\r\n"]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);
  return cells.map((row) => row.map(formatCell).map(quote).join(delimiter)).join("\r\n");
}

function parseDelimited(text: string, delimiter: string): Table {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let isQuoted = false;
  const endRow = (): void => {
    row.push(cell);
    rows.push(row);
    row = [];
    cell = "";
  };
  for (let index = 0; index < text.length; index += 1) {
    const character = text.charAt(index);
    if (isQuoted) {
      if (character !== '"') {
        cell += character;
      } else if (text.charAt(index + 1) === '"') {
        cell += '"';
        index += 1;
      } else {
        isQuoted = false;
      }
    } else if (character === '"' && cell === "") {
      isQuoted = true;
    } else if (character === delimiter) {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text.charAt(index + 1) === "\n") {
        index += 1;
      }
      endRow();
    } else {
      cell += character;
    }
  }
  if (cell !== "" || row.length > 0) {
    endRow();
  }
  return rows.map((cells) => cells.map(parseCellText));
}
