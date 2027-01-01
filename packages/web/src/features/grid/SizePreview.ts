/** Size a row or a column has while its border is dragged. */
export interface SizePreview {
  readonly index: number;
  readonly size: number;
}

/** Sizes with that of the row or column being dragged. */
export function withPreview(sizes: ReadonlyMap<number, number>, preview: SizePreview | null): ReadonlyMap<number, number> {
  return preview === null ? sizes : new Map([...sizes, [preview.index, preview.size]]);
}

/** Sizes by row or column number. */
export function toSizeMap(sizes: Readonly<Record<number, number>>): ReadonlyMap<number, number> {
  return new Map(Object.entries(sizes).map(([index, size]) => [Number(index), size]));
}

/** Rows or columns to resize with one of them: all that are selected as a whole if it is among them. */
export function listResized(index: number, first: number, last: number, isSelectedWhole: boolean): readonly number[] {
  return isSelectedWhole && index >= first && index <= last
    ? Array.from({ length: last - first + 1 }, (_index, offset) => first + offset)
    : [index];
}
