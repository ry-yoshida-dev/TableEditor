import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  activateSheet,
  addSheet,
  checkSheetName,
  createWorkbook,
  deleteSheet,
  duplicateSheet,
  editSheetStructure,
  getSheet,
  moveSheet,
  renameSheet,
  SheetNotFoundError,
  updateSheet,
  type Workbook,
} from "../src/index.js";

const namesOf = (workbook: Workbook): readonly string[] => workbook.sheets.map((sheet) => sheet.name);
const BOOK = addSheet(addSheet(createWorkbook("A", [[1]]), "B"), "C");

describe("workbook", () => {
  it("adds sheets right of the active one with free names", () => {
    assert.deepEqual(namesOf(BOOK), ["A", "B", "C"]);
    const added = addSheet(activateSheet(BOOK, "sheet-1"), "b");
    assert.deepEqual(namesOf(added), ["A", "b (2)", "B", "C"]);
    assert.equal(getSheet(added, added.activeId).name, "b (2)");
    assert.equal(namesOf(addSheet(addSheet(BOOK, "x".repeat(40)), "x".repeat(40))).at(-1)?.length, 31);
    assert.equal(namesOf(addSheet(BOOK, "a/b:c")).at(-1), "a b c");
  });
  it("copies a sheet with its own id", () => {
    const copied = duplicateSheet(BOOK, "sheet-1");
    assert.deepEqual(namesOf(copied), ["A", "A (2)", "B", "C"]);
    const changed = updateSheet(copied, copied.activeId, { table: [[2]] });
    assert.deepEqual(getSheet(changed, "sheet-1").table, [[1]]);
    assert.equal(new Set(changed.sheets.map((sheet) => sheet.id)).size, 4);
  });
  it("renames, and refuses names that cannot be used", () => {
    assert.deepEqual(namesOf(renameSheet(BOOK, "sheet-2", " 売上 ")), ["A", "売上", "C"]);
    assert.equal(checkSheetName(BOOK, "sheet-1", "a"), null);
    assert.equal(checkSheetName(BOOK, "sheet-1", "c"), "taken");
    assert.equal(checkSheetName(BOOK, "sheet-1", " "), "empty");
    assert.equal(checkSheetName(BOOK, "sheet-1", "a/b"), "invalidCharacter");
    assert.equal(checkSheetName(BOOK, "sheet-1", "x".repeat(32)), "tooLong");
    assert.throws(() => renameSheet(BOOK, "sheet-1", "C"), RangeError);
  });
  it("moves and deletes sheets, keeping the last one", () => {
    assert.deepEqual(namesOf(moveSheet(BOOK, "sheet-3", 0)), ["C", "A", "B"]);
    const deleted = deleteSheet(BOOK, "sheet-3");
    assert.equal(deleted.activeId, "sheet-2");
    const last = deleteSheet(deleteSheet(deleted, "sheet-1"), "sheet-2");
    assert.deepEqual(namesOf(last), ["B"]);
    assert.throws(() => getSheet(last, "sheet-1"), SheetNotFoundError);
  });
  it("moves column widths with their columns", () => {
    const wide = updateSheet(BOOK, "sheet-1", { columnWidths: { 0: 50, 2: 70 } });
    const widths = (kind: "insert" | "delete", at: number): unknown =>
      getSheet(editSheetStructure(wide, "sheet-1", { kind, axis: "column", at, count: 1 }), "sheet-1").columnWidths;
    assert.deepEqual(widths("insert", 1), { 0: 50, 3: 70 });
    assert.deepEqual(widths("delete", 0), { 1: 70 });
  });
});
