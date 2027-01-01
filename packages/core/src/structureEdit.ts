import { type CellRange, normalizeRange } from "./CellRange.js";
import type { Grid } from "./Table.js";

/**
 * Rows or columns inserted before a position, or deleted from it.
 *
 * It is handed to the application as data, so that whatever refers to cells, such as the ranges of a chart, can be moved
 * with {@link moveRange}.
 */
export interface StructureEdit {
  readonly kind: "insert" | "delete";
  readonly axis: "row" | "column";
  /** First row or column affected, from 0. */
  readonly at: number;
  readonly count: number;
}

/** What inserted rows or columns hold: nothing, or the same as the row above or the column to the left. */
export type InsertedContent = "empty" | "previous";

/** Copy of the grid with rows or columns inserted or deleted. */
export function applyStructureEdit<T>(table: Grid<T>, edit: StructureEdit, content: InsertedContent = "empty"): Grid<T> {
  const previous = content === "previous" ? edit.at - 1 : -1;
  switch (edit.axis) {
    case "row":
      return changeItems(table, edit, () => table[previous] ?? []);
    case "column":
      return table.map((row) => changeItems(row, edit, () => row[previous] ?? null));
  }
}

/**
 * Range holding the same cells after an edit, or null when all of them were deleted.
 *
 * Rows or columns inserted inside a range belong to it, and those inserted right before or after it do not.
 */
export function moveRange(range: CellRange, edit: StructureEdit): CellRange | null {
  const { top, left, bottom, right } = normalizeRange(range);
  const span = edit.axis === "row" ? moveSpan(top, bottom, edit) : moveSpan(left, right, edit);
  if (span === null) {
    return null;
  }
  const [start, end] = span;
  return edit.axis === "row" ? { top: start, left, bottom: end, right } : { top, left: start, bottom, right: end };
}

function changeItems<T>(items: readonly T[], { kind, at, count }: StructureEdit, createItem: () => T): readonly T[] {
  if (at >= items.length) {
    return items;
  }
  switch (kind) {
    case "insert":
      return [...items.slice(0, at), ...Array.from({ length: count }, createItem), ...items.slice(at)];
    case "delete":
      return [...items.slice(0, at), ...items.slice(at + count)];
  }
}

function moveSpan(start: number, end: number, { kind, at, count }: StructureEdit): readonly [number, number] | null {
  switch (kind) {
    case "insert":
      return [at <= start ? start + count : start, at <= end ? end + count : end];
    case "delete": {
      const countDeletedBefore = (index: number): number => Math.min(Math.max(index - at, 0), count);
      const newStart = start - countDeletedBefore(start);
      const newEnd = end - countDeletedBefore(end + 1);
      return newEnd < newStart ? null : [newStart, newEnd];
    }
  }
}
