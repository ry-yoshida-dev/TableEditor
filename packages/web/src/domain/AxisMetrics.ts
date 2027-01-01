/** Places of the rows, or the columns, of a grid in pixels. */
export interface AxisMetrics {
  /** Distance of the start of an item from the start of the grid. */
  readonly startOf: (index: number) => number;
  readonly sizeOf: (index: number) => number;
  /** Item at a distance from the start of the grid. */
  readonly indexAt: (offset: number) => number;
}

interface SizedItem {
  readonly index: number;
  readonly size: number;
  /** How much the items up to this one are larger than the default together. */
  readonly excess: number;
}

/**
 * Places of items of one default size with some of other sizes.
 *
 * Only the others are looked through, so that a long sheet costs no more than a short one.
 */
export function createAxisMetrics(defaultSize: number, sizes: ReadonlyMap<number, number>): AxisMetrics {
  let excess = 0;
  const items: readonly SizedItem[] = [...sizes]
    .sort(([a], [b]) => a - b)
    .map(([index, size]) => {
      excess += size - defaultSize;
      return { index, size, excess };
    });
  const countBefore = (index: number): number => findFirst(items.length, (position) => (items[position]?.index ?? index) >= index);
  const startOf = (index: number): number => index * defaultSize + (items[countBefore(index) - 1]?.excess ?? 0);
  const smallest = Math.max(1, Math.min(defaultSize, ...sizes.values()));
  return {
    startOf,
    sizeOf: (index) => sizes.get(index) ?? defaultSize,
    indexAt: (offset) =>
      offset <= 0 ? 0 : findFirst(Math.floor(offset / smallest) + items.length + 1, (index) => startOf(index + 1) > offset),
  };
}

/** First number from 0 that passes a test all later ones pass too, or the limit. */
function findFirst(limit: number, isPassing: (value: number) => boolean): number {
  let low = 0;
  let high = limit;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (isPassing(middle)) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }
  return low;
}
