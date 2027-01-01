import { formatCell } from "./cellText.js";
import type { CellValue } from "./Table.js";

/** How numbers are written. The value itself keeps every digit. */
export type NumberFormat =
  | { readonly kind: "number"; readonly decimals: number; readonly isGrouped: boolean }
  | { readonly kind: "currency"; readonly decimals: number; readonly symbol: string }
  /** 0.12 is written as 12%. */
  | { readonly kind: "percent"; readonly decimals: number }
  | { readonly kind: "scientific"; readonly decimals: number };

/** Most decimals a format can show. */
export const MAXIMUM_DECIMALS = 10;

const formatters = new Map<string, Intl.NumberFormat>();

/** Text a cell shows. Text and empty cells are not changed by the format. */
export function formatValue(value: CellValue, format: NumberFormat | null): string {
  if (format === null || typeof value !== "number") {
    return formatCell(value);
  }
  switch (format.kind) {
    case "number":
      return getFormatter("decimal", format.decimals, format.isGrouped).format(value);
    case "currency":
      return `${value < 0 ? "-" : ""}${format.symbol}${getFormatter("decimal", format.decimals, true).format(Math.abs(value))}`;
    case "percent":
      return getFormatter("percent", format.decimals, false).format(value);
    case "scientific":
      return value.toExponential(format.decimals);
  }
}

/** Format showing more or fewer decimals than now, starting from those the value has. */
export function changeDecimals(format: NumberFormat | null, value: CellValue, step: 1 | -1): NumberFormat {
  const current: NumberFormat = format ?? { kind: "number", decimals: countDecimals(value), isGrouped: false };
  return { ...current, decimals: Math.min(Math.max(current.decimals + step, 0), MAXIMUM_DECIMALS) };
}

/** Whether two formats write numbers alike. */
export function isSameNumberFormat(a: NumberFormat | null, b: NumberFormat | null): boolean {
  if (a === null || b === null || a.kind !== b.kind || a.decimals !== b.decimals) {
    return a === b;
  }
  const isGrouped = (format: NumberFormat): boolean => format.kind === "number" && format.isGrouped;
  const symbolOf = (format: NumberFormat): string => (format.kind === "currency" ? format.symbol : "");
  return isGrouped(a) === isGrouped(b) && symbolOf(a) === symbolOf(b);
}

/** Number of decimals a value is written with when it has no format. */
export function countDecimals(value: CellValue): number {
  const [, decimals = ""] = typeof value === "number" ? String(value).split(".") : [];
  return Math.min(/^\d*/.exec(decimals)?.[0].length ?? 0, MAXIMUM_DECIMALS);
}

function getFormatter(style: "decimal" | "percent", decimals: number, isGrouped: boolean): Intl.NumberFormat {
  const key = `${style} ${decimals} ${String(isGrouped)}`;
  const known = formatters.get(key);
  if (known !== undefined) {
    return known;
  }
  const digits = Math.min(Math.max(Math.trunc(decimals), 0), MAXIMUM_DECIMALS);
  const formatter = new Intl.NumberFormat("en-US", {
    style,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: isGrouped,
  });
  formatters.set(key, formatter);
  return formatter;
}
