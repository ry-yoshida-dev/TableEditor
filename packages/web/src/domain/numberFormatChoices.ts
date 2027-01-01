import { type CellValue, countDecimals, type NumberFormat } from "@table-editor/core";

/** Kinds of number formats offered. */
export type NumberFormatKind = "general" | "time" | NumberFormat["kind"];

export interface NumberFormatChoice {
  readonly kind: NumberFormatKind;
  readonly format: NumberFormat | null;
}

const MOST_DECIMALS = 3;

/** Formats to choose from, with as many decimals as suit a value. */
export function listNumberFormats(value: CellValue): readonly NumberFormatChoice[] {
  const decimals = Math.min(countDecimals(value), MOST_DECIMALS);
  return [
    { kind: "general", format: null },
    { kind: "number", format: { kind: "number", decimals, isGrouped: true } },
    { kind: "currency", format: { kind: "currency", decimals, symbol: "¥" } },
    { kind: "currency", format: { kind: "currency", decimals: 2, symbol: "$" } },
    { kind: "percent", format: { kind: "percent", decimals: Math.max(decimals - 2, 0) } },
    { kind: "date", format: { kind: "date", pattern: "yyyy/m/d" } },
    { kind: "date", format: { kind: "date", pattern: 'yyyy"年"m"月"d"日"' } },
    { kind: "time", format: { kind: "date", pattern: "h:mm" } },
    { kind: "scientific", format: { kind: "scientific", decimals: 2 } },
  ];
}

/** Kind a format is shown as; a date without a day is a time. */
export function getNumberFormatKind(format: NumberFormat | null): NumberFormatKind {
  if (format === null) {
    return "general";
  }
  return format.kind === "date" && !/[yd]/i.test(format.pattern) ? "time" : format.kind;
}
