/** Cells between two corners, both included, counted from 0. */
export interface CellRange {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

const MAXIMUM_ROW = 1_048_576;
const RANGE_PATTERN = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})(?::\$?([A-Z]{1,3})\$?([1-9]\d{0,6}))?$/;

/** The same cells with the corners in order. */
export function normalizeRange(range: CellRange): CellRange {
  return {
    top: Math.min(range.top, range.bottom),
    left: Math.min(range.left, range.right),
    bottom: Math.max(range.top, range.bottom),
    right: Math.max(range.left, range.right),
  };
}

/** Whether a range holds a cell. */
export function isInRange(range: CellRange, row: number, column: number): boolean {
  const { top, left, bottom, right } = normalizeRange(range);
  return row >= top && row <= bottom && column >= left && column <= right;
}

/** Letters of a column: A, B, ..., Z, AA. */
export function formatColumn(column: number): string {
  let letters = "";
  for (let rest = column + 1; rest > 0; rest = Math.floor((rest - 1) / 26)) {
    letters = String.fromCharCode(65 + ((rest - 1) % 26)) + letters;
  }
  return letters;
}

/** Text of a range as spreadsheets write it, such as `B2:B13`, or `B2` for one cell. */
export function formatRange(range: CellRange): string {
  const { top, left, bottom, right } = normalizeRange(range);
  const start = `${formatColumn(left)}${top + 1}`;
  return top === bottom && left === right ? start : `${start}:${formatColumn(right)}${bottom + 1}`;
}

/** Range written as `B2:B13` in any letter case or width, or null when the text is not one. */
export function parseRange(text: string): CellRange | null {
  const match = RANGE_PATTERN.exec(text.normalize("NFKC").trim().toUpperCase());
  if (match === null) {
    return null;
  }
  const [, startColumn = "", startRow = "", endColumn = startColumn, endRow = startRow] = match;
  const range = normalizeRange({
    top: Number(startRow) - 1,
    left: parseColumn(startColumn),
    bottom: Number(endRow) - 1,
    right: parseColumn(endColumn),
  });
  return range.bottom < MAXIMUM_ROW ? range : null;
}

function parseColumn(letters: string): number {
  return Array.from(letters).reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}
