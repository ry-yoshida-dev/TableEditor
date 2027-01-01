import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import {
  type CellRange,
  createWorkbook,
  formatRange,
  measureGrid,
  parseRange,
  resolveSelection,
  type StructureEdit,
  summarizeRange,
  type Table,
  TableSession,
} from "../src/index.js";

const range = (text: string): CellRange => parseRange(text) ?? assert.fail(text);
const TABLE: Table = [
  ["month", "sales"],
  [1, 30],
  [2, 10],
  [3, 20],
];

describe("TableSession", () => {
  let session: TableSession;
  const table = (): Table => session.getActiveSheet().table;
  const selected = (): string => formatRange(session.getValueRange());
  const column = (index: number): unknown => table().map((row) => row[index] ?? null);

  beforeEach(() => {
    session = new TableSession(createWorkbook("A", TABLE));
  });

  it("writes entered text when the draft is committed, and nothing when it is unchanged or cancelled", () => {
    session.goTo({ row: 1, column: 1 });
    session.startDraft("typing", "5");
    session.updateDraft("55");
    session.commitDraft();
    assert.equal(table()[1]?.[1], 55);
    session.editActiveCell();
    session.commitDraft();
    session.startDraft("typing", "9");
    session.cancelDraft();
    session.undo();
    assert.equal(session.getSnapshot().workbook.sheets[0]?.table, TABLE);
    assert.equal(session.getSnapshot().canUndo, false);
  });
  it("undoes to the same workbook and selects what changed", () => {
    const before = session.getSnapshot().workbook;
    session.selectRange(range("A2:B3"));
    session.clearValues();
    session.goTo({ row: 9, column: 9 });
    session.undo();
    assert.equal(session.getSnapshot().workbook, before);
    assert.equal(selected(), "A2:B3");
    session.redo();
    assert.deepEqual(table()[1], [null, null]);
    assert.equal(session.getSnapshot().canRedo, false);
  });
  it("selects whole columns to the end of the grid, and works on the used part", () => {
    session.selectSpan("columns", 1, 1);
    const { selection } = session.getSnapshot();
    assert.equal(formatRange(resolveSelection(selection, measureGrid(session.getActiveSheet(), selection))), "B1:B200");
    assert.equal(selected(), "B1:B4");
    session.format({ italic: true });
    assert.equal(session.getActiveSheet().styles.length, 200);
  });
  it("extends and jumps", () => {
    session.goTo({ row: 1, column: 0 });
    session.jump({ rows: 1, columns: 0 }, true);
    session.moveBy(0, 1, true);
    assert.equal(selected(), "A2:B4");
    session.moveBy(-9, 0);
    assert.equal(selected(), "A1");
  });
  it("carries styles with its own copied text only", () => {
    session.selectRange(range("A2:B2"));
    session.toggleStyle("bold");
    const text = session.copy();
    session.goTo({ row: 5, column: 0 });
    session.paste(`${text.trimEnd()}\n`);
    assert.equal(selected(), "A6:B6");
    assert.equal(session.getActiveStyle().bold, true);
    session.goTo({ row: 7, column: 0 });
    session.paste("x\ty\nz");
    assert.deepEqual(table().slice(7), [
      ["x", "y"],
      ["z", null],
    ]);
    assert.equal(session.getActiveStyle().bold, false);
  });
  it("pastes one value into every selected cell", () => {
    session.selectRange(range("A2:B3"));
    session.paste("7");
    assert.deepEqual(table().slice(1, 3), [
      [7, 7],
      [7, 7],
    ]);
  });
  it("sorts below a header, and only the selected rows when there are several", () => {
    session.goTo({ row: 2, column: 1 });
    session.sort("ascending");
    assert.deepEqual(column(1), ["sales", 10, 20, 30]);
    session.selectRange(range("A2:B3"));
    session.sort("descending");
    assert.deepEqual(column(0), ["month", 3, 2, 1]);
  });
  it("fills beside a neighbor and repeats the first row", () => {
    session.selectRange(range("C2"));
    session.startDraft("typing", "a");
    session.fillBesideNeighbor();
    assert.deepEqual(column(2), [null, "a", "a", "a"]);
    session.selectRange(range("B2:B4"));
    session.repeatFirstRow();
    assert.deepEqual(column(1), ["sales", 30, 30, 30]);
  });
  it("tells listeners about inserted and deleted rows", () => {
    const edits: StructureEdit[] = [];
    const stop = session.onStructureEdit((_sheet, edit) => edits.push(edit));
    session.selectRange(range("A2:A3"));
    session.editStructure("delete", "row");
    stop();
    session.editStructure("insert", "column");
    assert.deepEqual(edits, [{ kind: "delete", axis: "row", at: 1, count: 2 }]);
  });
  it("keeps a selection per sheet, and sheet changes can be undone", () => {
    session.goTo({ row: 3, column: 1 });
    session.addSheet("B");
    assert.equal(selected(), "A1");
    session.activateNeighbor(-1);
    assert.equal(selected(), "B4");
    assert.equal(session.renameSheet("sheet-2", "a"), false);
    assert.deepEqual(session.getSnapshot().notice, { kind: "sheetNameRefused", problem: "taken" });
    session.deleteSheet("sheet-2");
    session.undo();
    assert.equal(session.getSnapshot().workbook.sheets.length, 2);
  });
  it("sums up the selection", () => {
    assert.deepEqual(summarizeRange(TABLE, range("B1:B4")), { count: 4, numberCount: 3, sum: 60, mean: 20 });
    assert.equal(summarizeRange(TABLE, range("A1")).mean, null);
  });
});
