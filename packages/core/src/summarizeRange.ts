import type { CellRange } from "./CellRange.js";
import { readRange, type Table } from "./Table.js";

/** Totals of the cells of a range. */
export interface RangeSummary {
  /** Number of cells that are not empty. */
  readonly count: number;
  readonly numberCount: number;
  readonly sum: number;
  /** Null without numbers. */
  readonly mean: number | null;
}

/** Totals of the cells of a range. */
export function summarizeRange(table: Table, range: CellRange): RangeSummary {
  let count = 0;
  let numberCount = 0;
  let sum = 0;
  for (const row of readRange(table, range)) {
    for (const value of row) {
      count += value === null ? 0 : 1;
      if (typeof value === "number") {
        numberCount += 1;
        sum += value;
      }
    }
  }
  return { count, numberCount, sum, mean: numberCount === 0 ? null : sum / numberCount };
}
