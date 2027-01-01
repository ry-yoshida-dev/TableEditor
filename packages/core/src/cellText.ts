import type { CellValue } from "./Table.js";

const NUMBER_PATTERN = /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d*)?(?:e[+-]?\d+)?$/i;
// A code such as 007 would lose its zeros as a number.
const CODE_PATTERN = /^[+-]?0\d/;

/** Value of a cell from the text typed or pasted into it: a number where the text is one, in any width. */
export function parseCellText(text: string): CellValue {
  const plain = text.normalize("NFKC").trim();
  if (plain === "") {
    return null;
  }
  if (/\d/.test(plain) && NUMBER_PATTERN.test(plain) && !CODE_PATTERN.test(plain)) {
    const number = Number(plain.replaceAll(",", ""));
    if (Number.isFinite(number)) {
      return number;
    }
  }
  return text;
}

/** Text of a cell. */
export function formatCell(value: CellValue): string {
  return value === null ? "" : String(value);
}
