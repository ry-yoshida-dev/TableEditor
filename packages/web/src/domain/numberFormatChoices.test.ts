import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getNumberFormatKind, listNumberFormats } from "./numberFormatChoices.js";

describe("number formats offered", () => {
  it("are shown as what they are", () => {
    for (const { kind, format } of listNumberFormats(1.25)) {
      assert.equal(getNumberFormatKind(format), kind);
    }
  });
});
