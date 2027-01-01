import type { AxisMetrics } from "./AxisMetrics.js";

/** Visible part of the rows, or the columns, of a grid whose first ones may stay in view. */
export interface AxisView {
  readonly metrics: AxisMetrics;
  /** Number of items, in view or not. */
  readonly count: number;
  /** Number of items from the first one that do not scroll. */
  readonly frozenCount: number;
  /** Scrolled distance in pixels. */
  readonly scroll: number;
  /** Size of the visible part in pixels. */
  readonly size: number;
}

/** Items to draw, both ends included; none when the last is before the first. */
export interface ItemSpan {
  readonly first: number;
  readonly last: number;
}

/** Size in pixels of the part that does not scroll. */
export function measureFrozen({ metrics, frozenCount }: AxisView): number {
  return metrics.startOf(frozenCount);
}

/** Distance an item is moved by to stay in view. */
export function offsetOf({ frozenCount, scroll }: AxisView, index: number): number {
  return index < frozenCount ? scroll : 0;
}

/** Item at a distance from the start of the visible part. */
export function indexAtPoint(view: AxisView, point: number): number {
  const { metrics, count, scroll } = view;
  return Math.min(count - 1, metrics.indexAt(point < measureFrozen(view) ? point : point + scroll));
}

/** Items in view that scroll. */
export function findScrolledSpan(view: AxisView): ItemSpan {
  const { metrics, count, frozenCount, scroll, size } = view;
  return {
    first: Math.max(frozenCount, metrics.indexAt(scroll + measureFrozen(view))),
    last: Math.min(count - 1, metrics.indexAt(scroll + size)),
  };
}

/** Items in view that do not scroll. */
export function findFrozenSpan({ metrics, frozenCount, size }: AxisView): ItemSpan {
  return { first: 0, last: Math.min(frozenCount - 1, metrics.indexAt(size)) };
}

/** Scrolled distance that brings an item into view, moving no farther than needed. */
export function scrollToShow(view: AxisView, index: number): number {
  const { metrics, frozenCount, scroll, size } = view;
  if (index < frozenCount) {
    return scroll;
  }
  const start = metrics.startOf(index) - measureFrozen(view);
  const end = metrics.startOf(index + 1) - size;
  return start < scroll ? start : Math.max(scroll, Math.min(start, end));
}
