import { type CellRange, isInRange } from "./CellRange.js";
import type { FillDirection } from "./fillRange.js";
import { moveRange, type StructureEdit } from "./structureEdit.js";
import { clearRange, getCell, type Table, writeBlock } from "./Table.js";

/**
 * Ranges shown as one cell each. They do not overlap.
 *
 * Only the first cell of a merged range has a value; each of its cells keeps a style, whose borders frame the range.
 */
export type MergedRanges = readonly CellRange[];

/** Whether two ranges share a cell. */
export function isOverlapping(a: CellRange, b: CellRange): boolean {
  return a.top <= b.bottom && b.top <= a.bottom && a.left <= b.right && b.left <= a.right;
}

/** Merged range a cell is in, or null. */
export function findMerge(merges: MergedRanges, row: number, column: number): CellRange | null {
  return merges.find((merge) => isInRange(merge, row, column)) ?? null;
}

/** Range grown until it cuts no merged range. */
export function expandRange(merges: MergedRanges, range: CellRange): CellRange {
  const grown = merges.reduce(
    (joined, merge) =>
      isOverlapping(joined, merge)
        ? {
            top: Math.min(joined.top, merge.top),
            left: Math.min(joined.left, merge.left),
            bottom: Math.max(joined.bottom, merge.bottom),
            right: Math.max(joined.right, merge.right),
          }
        : joined,
    range,
  );
  const isGrown = grown.top !== range.top || grown.left !== range.left || grown.bottom !== range.bottom || grown.right !== range.right;
  return isGrown ? expandRange(merges, grown) : range;
}

/** Merged ranges without those sharing a cell with a range. */
export function removeMerges(merges: MergedRanges, range: CellRange): MergedRanges {
  const rest = merges.filter((merge) => !isOverlapping(merge, range));
  return rest.length === merges.length ? merges : rest;
}

/** Merged ranges with others in place of those sharing a cell with a range. */
export function replaceMerges(merges: MergedRanges, range: CellRange, added: MergedRanges): MergedRanges {
  const rest = removeMerges(merges, range);
  return added.length === 0 ? rest : [...rest, ...added];
}

/** Merged ranges moved by a number of rows and columns. */
export function shiftMerges(merges: MergedRanges, rows: number, columns: number): MergedRanges {
  return merges.map(({ top, left, bottom, right }) => ({
    top: top + rows,
    left: left + columns,
    bottom: bottom + rows,
    right: right + columns,
  }));
}

/** Merged ranges of a source repeated beyond it as often as whole ones fit, without those of the source. */
export function repeatMerges(merges: MergedRanges, source: CellRange, direction: FillDirection, count: number): MergedRanges {
  const isDown = direction === "down";
  const length = isDown ? source.bottom - source.top + 1 : source.right - source.left + 1;
  const last = (isDown ? source.bottom : source.right) + count;
  const own = merges.filter((merge) => isOverlapping(merge, source));
  return Array.from({ length: Math.ceil(count / length) }, (_copy, index) => (index + 1) * length)
    .flatMap((offset) => shiftMerges(own, isDown ? offset : 0, isDown ? 0 : offset))
    .filter((merge) => (isDown ? merge.bottom : merge.right) <= last);
}

/** Merged ranges after rows or columns were inserted or deleted. One left with a single cell is no longer merged. */
export function moveMerges(merges: MergedRanges, edit: StructureEdit): MergedRanges {
  return merges.flatMap((merge) => {
    const moved = moveRange(merge, edit);
    return moved === null || (moved.top === moved.bottom && moved.left === moved.right) ? [] : [moved];
  });
}

/** Table without the values of cells that a merged range hides. */
export function clearHidden(table: Table, merges: MergedRanges): Table {
  return merges.reduce((cleared, merge) => {
    const isHiding = cleared
      .slice(merge.top, merge.bottom + 1)
      .some((row, offset) => row.slice(merge.left, merge.right + 1).some((value, column) => value !== null && offset + column > 0));
    return isHiding ? writeBlock(clearRange(cleared, merge), merge.top, merge.left, [[getCell(cleared, merge.top, merge.left)]]) : cleared;
  }, table);
}
