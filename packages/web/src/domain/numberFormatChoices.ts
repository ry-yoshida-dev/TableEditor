import { type CellValue, countDecimals, type NumberFormat } from "@table-editor/core";

/** Kinds of number formats offered. */
export type NumberFormatKind = "general" | NumberFormat["kind"];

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
    { kind: "scientific", format: { kind: "scientific", decimals: 2 } },
  ];
}
