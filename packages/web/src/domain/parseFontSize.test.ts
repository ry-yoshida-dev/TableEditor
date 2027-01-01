import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseFontSize } from "./parseFontSize.js";

describe("parseFontSize", () => {
  it("reads sizes and refuses the rest", () => {
    assert.deepEqual(["24", "１０．６", "409", "0", "410", "", "x"].map(parseFontSize), [24, 10.5, 409, null, null, null, null]);
  });
});
