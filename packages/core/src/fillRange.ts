import { type CellRange, normalizeRange } from "./CellRange.js";
import { type CellValue, type Grid, readRange, type Table, writeBlock } from "./Table.js";

/** Where a range is continued to. */
export type FillDirection = "down" | "right";

/**
 * Copy of the table with a range continued down or to the right, as dragging the fill handle does.
 *
 * Two or more numbers continue in equal steps, a text holding a number, such as `1月` or `Q1`, counts up, and anything
 * else repeats.
 */
export function fillRange(table: Table, source: CellRange, direction: FillDirection, count: number): Table {
  return extendRange(table, source, direction, count, continueValues);
}

/** Copy of the grid with a range repeated down or to the right. */
export function repeatRange<T>(grid: Grid<T>, source: CellRange, direction: FillDirection, count: number): Grid<T> {
  return extendRange(grid, source, direction, count, (items) =>
    Array.from({ length: count }, (_item, index) => items[index % items.length] ?? null),
  );
}

function extendRange<T>(
  table: Grid<T>,
  source: CellRange,
  direction: FillDirection,
  count: number,
  continueItems: (items: readonly (T | null)[], count: number) => readonly (T | null)[],
): Grid<T> {
  const { top, left, bottom, right } = normalizeRange(source);
  const cells = readRange(table, source);
  switch (direction) {
    case "right":
      return writeBlock(
        table,
        top,
        right + 1,
        cells.map((row) => continueItems(row, count)),
      );
    case "down": {
      const columns = (cells[0] ?? []).map((_value, column) =>
        continueItems(
          cells.map((row) => row[column] ?? null),
          count,
        ),
      );
      const block = Array.from({ length: count }, (_row, row) => columns.map((column) => column[row] ?? null));
      return writeBlock(table, bottom + 1, left, block);
    }
  }
}

function continueValues(values: readonly CellValue[], count: number): readonly CellValue[] {
  const numbers = values.filter((value) => typeof value === "number");
  const first = numbers[0];
  const last = numbers.at(-1);
  if (first !== undefined && last !== undefined && numbers.length > 1 && numbers.length === values.length) {
    const step = (last - first) / (numbers.length - 1);
    const isEven = numbers.every((number, index) => Math.abs(first + step * index - number) <= Math.abs(step) * 1e-9);
    if (isEven) {
      // Rounding hides the error of binary fractions, such as 0.1 + 0.2.
      return Array.from({ length: count }, (_value, index) => Number((last + step * (index + 1)).toPrecision(12)));
    }
  }
  return Array.from({ length: count }, (_value, index) => {
    const value = values[index % values.length] ?? null;
    return typeof value === "string" ? countUp(value, values.length * (Math.floor(index / values.length) + 1)) : value;
  });
}

function countUp(text: string, step: number): string {
  // A date or a code with several numbers has no single one to count, so it repeats.
  const numbers = text.match(/\d+/g) ?? [];
  const [digits] = numbers;
  if (digits === undefined || numbers.length > 1 || digits.length > 15) {
    return text;
  }
  return text.replace(digits, String(Number(digits) + step).padStart(digits.length, "0"));
}
