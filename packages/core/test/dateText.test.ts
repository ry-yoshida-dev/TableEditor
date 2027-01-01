import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createWorkbook, formatDate, formatEditableDate, formatPlain, parseDate, TableSession, toPlainTable } from "../src/index.js";

describe("dates", () => {
  it("are written by a pattern", () => {
    const serial = 46_027.395_833_333_3;
    assert.equal(formatDate(serial, "yyyy/mm/dd h:mm"), "2026/01/05 9:30");
    assert.equal(formatDate(serial, 'yyyy"年"m"月"d"日"(aaa)'), "2026年1月5日(月)");
    assert.equal(formatDate(serial, "d-mmm-yy"), "5-Jan-26");
    assert.equal(formatDate(serial + 0.5, "h:mm:ss AM/PM"), "9:30:00 PM");
    assert.equal(formatDate(1.5, "[h]:mm"), "36:00");
    assert.equal(formatDate(1, "yyyy/m/d"), "1900/1/1");
    assert.equal(formatDate(61, "yyyy/m/d"), "1900/3/1");
    assert.equal(formatDate(-1, "yyyy/m/d"), null);
  });
  it("are read back", () => {
    for (const text of ["2026/1/5", "2026/1/5 9:30", "1900/1/1", "1900/3/1", "9:30", "0:00", "2024/2/29 23:59:59"]) {
      const serial = parseDate(text) ?? assert.fail(text);
      assert.equal(formatEditableDate(serial), text);
    }
    assert.equal(parseDate("２０２６年１月５日"), 46_027);
    for (const text of ["2026/2/30", "2026/1", "25:00", "1/5", "", "12"]) {
      assert.equal(parseDate(text), null, text);
    }
  });
  it("are edited and saved as text", () => {
    const session = new TableSession(createWorkbook("A", [[46_027]]));
    session.format({ numberFormat: { kind: "date", pattern: "m/d" } });
    assert.equal(session.getActiveText(), "2026/1/5");
    session.startDraft("editing", "2026/1/6");
    session.commitDraft();
    assert.equal(session.getActiveSheet().table[0]?.[0], 46_028);
    assert.deepEqual(toPlainTable(session.getActiveSheet()), [["2026/1/6"]]);
    assert.equal(formatPlain(0.5, null), "0.5");
  });
});
