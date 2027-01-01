import { formatCell } from "./cellText.js";
import { formatDate, formatEditableDate } from "./dateText.js";
import type { CellValue } from "./Table.js";

/** How numbers are written. The value itself keeps every digit. */
export type NumberFormat =
  | { readonly kind: "number"; readonly decimals: number; readonly isGrouped: boolean }
  | { readonly kind: "currency"; readonly decimals: number; readonly symbol: string }
  /** 0.12 is written as 12%. */
  | { readonly kind: "percent"; readonly decimals: number }
  | { readonly kind: "scientific"; readonly decimals: number }
  /** A date or time, see {@link formatDate} for the number and the pattern. */
  | { readonly kind: "date"; readonly pattern: string };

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
    case "date":
      return formatDate(value, format.pattern) ?? formatCell(value);
  }
}

/** Text that gives the value back when it is entered: dates are written out, and numbers keep every digit. */
export function formatPlain(value: CellValue, format: NumberFormat | null): string {
  const date = format?.kind === "date" && typeof value === "number" ? formatEditableDate(value) : null;
  return date ?? formatCell(value);
}

/** Format showing more or fewer decimals than now, starting from those the value has. */
export function changeDecimals(format: NumberFormat | null, value: CellValue, step: 1 | -1): NumberFormat {
  const current: NumberFormat = format ?? { kind: "number", decimals: countDecimals(value), isGrouped: false };
  if (current.kind === "date") {
    return current;
  }
  return { ...current, decimals: Math.min(Math.max(current.decimals + step, 0), MAXIMUM_DECIMALS) };
}

/** Whether two formats write numbers alike. */
export function isSameNumberFormat(a: NumberFormat | null, b: NumberFormat | null): boolean {
  return a === b || (a !== null && b !== null && describeFormat(a) === describeFormat(b));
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

function describeFormat(format: NumberFormat): string {
  switch (format.kind) {
    case "number":
      return `number ${format.decimals} ${String(format.isGrouped)}`;
    case "currency":
      return `currency ${format.decimals} ${format.symbol}`;
    case "percent":
    case "scientific":
      return `${format.kind} ${format.decimals}`;
    case "date":
      return `date ${format.pattern}`;
  }
}
