import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createAxisMetrics } from "./AxisMetrics.js";
import { type AxisView, findFrozenSpan, findScrolledSpan, indexAtPoint, scrollToShow } from "./AxisView.js";

const view: AxisView = { metrics: createAxisMetrics(10, new Map([[1, 20]])), count: 100, frozenCount: 2, scroll: 40, size: 100 };

describe("AxisView", () => {
  it("finds items below the frozen ones by the scrolled distance", () => {
    assert.deepEqual([indexAtPoint(view, 29), indexAtPoint(view, 30), indexAtPoint(view, 5000)], [1, 6, 99]);
  });
  it("draws the frozen items and those in the rest of the view", () => {
    assert.deepEqual(findFrozenSpan(view), { first: 0, last: 1 });
    assert.deepEqual(findScrolledSpan(view), { first: 6, last: 13 });
  });
  it("scrolls items out from under the frozen ones", () => {
    assert.deepEqual([scrollToShow(view, 0), scrollToShow(view, 3), scrollToShow(view, 8), scrollToShow(view, 20)], [40, 10, 40, 120]);
  });
});
