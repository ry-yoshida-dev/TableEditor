import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { findTabPosition } from "./findTabPosition.js";

describe("findTabPosition", () => {
  it("counts the tabs passed", () => {
    assert.deepEqual(
      [0, 15, 99].map((pointer) => findTabPosition([10, 20], pointer)),
      [0, 1, 2],
    );
  });
});
