import { formatCell, parseCellText } from "../cellText.js";
import type { CellValue, Table } from "../Table.js";
import type { CellPosition } from "./Selection.js";

/** What to look for in cells. */
export interface SearchQuery {
  readonly text: string;
  readonly isCaseSensitive: boolean;
  /** Whether a cell must hold nothing else. */
  readonly isWholeCell: boolean;
}

/** Cells holding what is looked for, row by row. */
export function searchTable(table: Table, query: SearchQuery): readonly CellPosition[] {
  const pattern = createPattern(query, "");
  return pattern === null
    ? []
    : table.flatMap((cells, row) => cells.flatMap((value, column) => (pattern.test(formatCell(value)) ? [{ row, column }] : [])));
}

/** Value with every place that is looked for replaced. */
export function replaceInValue(value: CellValue, query: SearchQuery, replacement: string): CellValue {
  const pattern = createPattern(query, "g");
  const text = formatCell(value);
  // A function keeps "$" in the replacement from having a meaning.
  const replaced = pattern === null ? text : text.replace(pattern, () => replacement);
  return replaced === text ? value : parseCellText(replaced);
}

function createPattern({ text, isCaseSensitive, isWholeCell }: SearchQuery, flags: string): RegExp | null {
  if (text === "") {
    return null;
  }
  const escaped = text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  return new RegExp(isWholeCell ? `^(?:${escaped})$` : escaped, `u${flags}${isCaseSensitive ? "" : "i"}`);
}
