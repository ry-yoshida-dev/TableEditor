import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createAxisMetrics } from "./AxisMetrics.js";

describe("createAxisMetrics", () => {
  it("places items around those of other sizes", () => {
    const metrics = createAxisMetrics(
      10,
      new Map([
        [3, 50],
        [1, 4],
      ]),
    );
    assert.deepEqual([0, 1, 2, 3, 4, 5].map(metrics.startOf), [0, 10, 14, 24, 74, 84]);
    assert.deepEqual([1, 3, 4].map(metrics.sizeOf), [4, 50, 10]);
    assert.deepEqual([-5, 0, 9, 10, 13, 14, 73, 74, 1000].map(metrics.indexAt), [0, 0, 0, 1, 1, 2, 3, 4, 96]);
  });
  it("finds every item from its start", () => {
    const metrics = createAxisMetrics(26, new Map(Array.from({ length: 50 }, (_item, index) => [index * 7, 52])));
    for (let index = 0; index < 1000; index += 1) {
      assert.equal(metrics.indexAt(metrics.startOf(index)), index);
    }
  });
});
