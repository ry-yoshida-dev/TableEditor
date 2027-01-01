import { normalizeRange, type CellRange } from "../CellRange.js";
import { type Cells, clearCells, fillCells, readCells, sortCells, transposeCells, writeCells } from "../Cells.js";
import { type CellStyle, DEFAULT_CELL_STYLE, formatCells, getCellStyle } from "../CellStyle.js";
import { formatCell, parseCellText } from "../cellText.js";
import { formatTabSeparated, parseTabSeparated } from "../delimitedText.js";
import type { FillDirection } from "../fillRange.js";
import { findChangedRange } from "../findChangedRange.js";
import type { SortDirection } from "../sortRows.js";
import type { StructureEdit } from "../structureEdit.js";
import { clearRange, countColumns, findUsedRange, getCell, readRange, type Table, writeBlock } from "../Table.js";
import {
  activateSheet,
  addSheet,
  checkSheetName,
  deleteSheet,
  duplicateSheet,
  editSheetStructure,
  getSheet,
  moveSheet,
  renameSheet,
  type Sheet,
  updateSheet,
  type Workbook,
} from "../Workbook.js";
import { type CellStep, findJump } from "./findJump.js";
import {
  type CellPosition,
  MAXIMUM_COLUMN_COUNT,
  MAXIMUM_ROW_COUNT,
  measureGrid,
  resolveSelection,
  resolveUsedSelection,
  type Selection,
  selectCell,
  selectCells,
  type SelectionSpan,
} from "./Selection.js";
import type { TableNotice } from "./TableNotice.js";
import type { CellDraft, TableSnapshot } from "./TableSnapshot.js";

/** Called after rows or columns of a sheet were inserted or deleted, before the snapshot changes. */
export type StructureListener = (sheetId: string, edit: StructureEdit) => void;

/** Style properties that are on or off. */
export type StyleToggle = "bold" | "italic" | "underline" | "strikethrough";

interface ShowOptions {
  readonly notice?: TableNotice;
  readonly selection?: Selection;
}

const FIRST_CELL: Selection = selectCell({ row: 0, column: 0 });
const HISTORY_LIMIT = 200;

/**
 * A workbook being edited: its selection, the text being entered, and undo and redo.
 *
 * It has no user interface, so that several views, such as a table and a chart of it, can follow one session. A workbook
 * is never changed in place, and undoing gives back the same object, so data belonging to one can be looked up by it.
 */
export class TableSession {
  private snapshot: TableSnapshot;
  private past: readonly Workbook[] = [];
  private future: readonly Workbook[] = [];
  private copied: { readonly text: string; readonly cells: Cells } | null = null;
  private readonly selections = new Map<string, Selection>();
  private readonly listeners = new Set<() => void>();
  private readonly structureListeners = new Set<StructureListener>();

  public constructor(workbook: Workbook) {
    this.snapshot = createSnapshot(workbook);
  }

  /** State now; the same object until it changes. */
  public readonly getSnapshot = (): TableSnapshot => this.snapshot;

  /** Call a function after every change, until the returned function is called. */
  public readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Call a function when rows or columns are inserted or deleted, until the returned function is called. */
  public onStructureEdit(listener: StructureListener): () => void {
    this.structureListeners.add(listener);
    return () => void this.structureListeners.delete(listener);
  }

  /** Put another workbook in place of this one, forgetting its history. */
  public replaceWorkbook(workbook: Workbook): void {
    this.past = [];
    this.future = [];
    this.selections.clear();
    this.update(createSnapshot(workbook));
  }

  /** Show a notice, or none. */
  public notify(notice: TableNotice | null): void {
    this.update({ notice });
  }

  // Selection

  public select(selection: Selection): void {
    this.update({ selection, revealed: selection.span === "cells" ? { ...selection.focus } : null, notice: null });
  }

  /** Select whole rows or columns from a position to another. */
  public selectSpan(span: Exclude<SelectionSpan, "cells">, from: number, to: number): void {
    const toCell = (index: number): CellPosition => (span === "rows" ? { row: index, column: 0 } : { row: 0, column: index });
    this.select({ anchor: toCell(from), focus: toCell(to), span });
  }

  public selectRange(range: CellRange): void {
    const selection = selectCells(normalizeRange(range));
    this.select(selection);
    this.update({ revealed: { ...selection.anchor } });
  }

  /** Select a cell, or extend the selection to it. */
  public goTo(cell: CellPosition, isExtending = false): void {
    const focus = {
      row: Math.min(Math.max(cell.row, 0), MAXIMUM_ROW_COUNT - 1),
      column: Math.min(Math.max(cell.column, 0), MAXIMUM_COLUMN_COUNT - 1),
    };
    this.select(isExtending ? { ...this.snapshot.selection, focus } : selectCell(focus));
  }

  /** Move from the active cell, or extend the selection, by a number of cells. */
  public moveBy(rows: number, columns: number, isExtending = false): void {
    const { row, column } = this.getOrigin(isExtending);
    this.goTo({ row: row + rows, column: column + columns }, isExtending);
  }

  /** Move as Ctrl and an arrow key do, see {@link findJump}. */
  public jump(step: CellStep, isExtending = false): void {
    this.goTo(findJump(this.getActiveSheet().table, this.getOrigin(isExtending), step), isExtending);
  }

  /** Select every cell in use. */
  public selectAll(): void {
    this.update({ selection: selectCells(this.getUsedRange()), revealed: null, notice: null });
  }

  // Entering text

  public startDraft(kind: CellDraft["kind"], text: string): void {
    this.update({ draft: { kind, text }, revealed: { ...this.snapshot.selection.anchor } });
  }

  /** Open the active cell for editing with the text it has. */
  public editActiveCell(): void {
    this.startDraft("editing", this.getActiveText());
  }

  public updateDraft(text: string): void {
    const { draft } = this.snapshot;
    if (draft !== null) {
      this.update({ draft: { ...draft, text } });
    }
  }

  public cancelDraft(): void {
    if (this.snapshot.draft !== null) {
      this.update({ draft: null });
    }
  }

  /** Write the text being entered, if any, into the active cell. Every command but formatting does so first. */
  public commitDraft(): void {
    const { draft, selection } = this.snapshot;
    if (draft === null) {
      return;
    }
    this.update({ draft: null });
    const { row, column } = selection.anchor;
    const { table } = this.getActiveSheet();
    const value = parseCellText(draft.text);
    if (value !== getCell(table, row, column)) {
      this.changeCells({ table: writeBlock(table, row, column, [[value]]) });
    }
  }

  // History

  public undo(): void {
    this.commitDraft();
    const workbook = this.past.at(-1);
    if (workbook !== undefined) {
      this.past = this.past.slice(0, -1);
      this.future = [...this.future, this.snapshot.workbook];
      this.showChange(workbook);
    }
  }

  public redo(): void {
    this.commitDraft();
    const workbook = this.future.at(-1);
    if (workbook !== undefined) {
      this.future = this.future.slice(0, -1);
      this.past = [...this.past, this.snapshot.workbook];
      this.showChange(workbook);
    }
  }

  // Clipboard

  /** Tab-separated text of the selection. Pasting the same text again brings the styles along. */
  public copy(): string {
    this.commitDraft();
    const range = this.getValueRange();
    const text = this.holdCells(range);
    this.notify({ kind: "copied", range });
    return text;
  }

  public cut(): string {
    this.commitDraft();
    const range = this.getValueRange();
    const text = this.holdCells(range);
    this.changeCells(clearCells(this.getActiveSheet(), range));
    return text;
  }

  /** Write tab-separated text from the first selected cell, or one value into every selected cell. */
  public paste(text: string): void {
    this.commitDraft();
    const isOwn = this.copied !== null && normalizeLines(this.copied.text) === normalizeLines(text);
    const block = (isOwn ? this.copied?.cells : undefined) ?? { table: alignRows(parseTabSeparated(text)), styles: null };
    if (block.table.length === 0) {
      return;
    }
    const range = this.getValueRange();
    const isSingle = block.table.length === 1 && countColumns(block.table) === 1;
    const rowCount = isSingle ? range.bottom - range.top + 1 : block.table.length;
    const columnCount = isSingle ? range.right - range.left + 1 : countColumns(block.table);
    const spread = <T>(grid: readonly (readonly T[])[]): readonly (readonly T[])[] =>
      isSingle
        ? Array.from({ length: rowCount }, () => grid.flatMap((row) => Array.from({ length: columnCount }, () => row).flat()))
        : grid;
    const { top, left } = range;
    const sheet = this.getActiveSheet();
    const table = spread(block.table);
    this.changeCells(
      block.styles === null
        ? { table: writeBlock(sheet.table, top, left, table) }
        : writeCells(sheet, top, left, { table, styles: spread(block.styles) }),
      {
        notice: { kind: "pasted", rowCount, columnCount },
        selection: selectCells({ top, left, bottom: top + rowCount - 1, right: left + columnCount - 1 }),
      },
    );
  }

  // Cells

  /** Empty the selected cells, keeping their styles. */
  public clearValues(): void {
    this.commitDraft();
    this.changeCells({ table: clearRange(this.getActiveSheet().table, this.getValueRange()) });
  }

  /** Change some properties of the style of the selected cells. Text being entered goes on. */
  public format(change: Partial<CellStyle>): void {
    const sheet = this.getActiveSheet();
    const range = resolveSelection(this.snapshot.selection, measureGrid(sheet, this.snapshot.selection));
    const cells = formatCells(sheet, range, change);
    if (findChangedRange(sheet, cells) !== null) {
      this.changeCells(cells);
    }
  }

  /** Turn a style property on or off in the selected cells, by what the active cell has. */
  public toggleStyle(property: StyleToggle): void {
    this.format({ [property]: !this.getActiveStyle()[property] });
  }

  public clearFormat(): void {
    this.format(DEFAULT_CELL_STYLE);
  }

  /** Continue the selection down or to the right, see {@link fillCells}. */
  public fill(direction: FillDirection, count: number): void {
    this.commitDraft();
    const source = this.getValueRange();
    if (count < 1) {
      return;
    }
    const filled = direction === "down" ? { ...source, bottom: source.bottom + count } : { ...source, right: source.right + count };
    this.changeCells(fillCells(this.getActiveSheet(), source, direction, count), {
      notice: { kind: "filled" },
      selection: selectCells(filled),
    });
  }

  /** Continue the selection down as far as the column beside it is filled. */
  public fillBesideNeighbor(): void {
    const { table } = this.getActiveSheet();
    const { bottom, left, right } = this.getValueRange();
    const neighbor = left > 0 ? left - 1 : right + 1;
    let count = 0;
    while (getCell(table, bottom + count + 1, neighbor) !== null) {
      count += 1;
    }
    this.fill("down", count);
  }

  /** Copy the first selected row to the rows below it. */
  public repeatFirstRow(): void {
    this.commitDraft();
    const range = this.getValueRange();
    const count = range.bottom - range.top;
    if (count > 0) {
      const sheet = this.getActiveSheet();
      const { table, styles } = readCells(sheet, { ...range, bottom: range.top });
      const block = {
        table: Array.from({ length: count }, () => table).flat(),
        styles: Array.from({ length: count }, () => styles).flat(),
      };
      this.changeCells(writeCells(sheet, range.top + 1, range.left, block));
    }
  }

  /**
   * Sort rows by the column of the active cell.
   *
   * With one row or whole columns selected, every row in use is sorted, except a first row without numbers, which is
   * taken for a header.
   */
  public sort(direction: SortDirection): void {
    this.commitDraft();
    const { selection } = this.snapshot;
    const sheet = this.getActiveSheet();
    const { column } = selection.anchor;
    const selected = this.getValueRange();
    const isAll = selected.top === selected.bottom || selection.span === "columns";
    const range = isAll ? skipHeader(sheet.table, this.getUsedRange()) : selected;
    this.changeCells(sortCells(sheet, range, column, direction), { notice: { kind: "sorted", range, column, direction } });
  }

  /** Swap the rows and columns of the selection. */
  public transpose(): void {
    this.commitDraft();
    const { cells, range } = transposeCells(this.getActiveSheet(), this.getValueRange());
    this.changeCells(cells, { notice: { kind: "transposed" }, selection: selectCells(range) });
  }

  /** Insert as many rows or columns as are selected before them, or delete them. */
  public editStructure(kind: StructureEdit["kind"], axis: StructureEdit["axis"]): void {
    this.commitDraft();
    const { top, left, bottom, right } = this.getValueRange();
    const edit: StructureEdit =
      axis === "row" ? { kind, axis, at: top, count: bottom - top + 1 } : { kind, axis, at: left, count: right - left + 1 };
    const { workbook } = this.snapshot;
    const edited = editSheetStructure(workbook, workbook.activeId, edit);
    for (const listener of this.structureListeners) {
      listener(workbook.activeId, edit);
    }
    this.record(edited, { notice: { kind: "structureEdited", edit } });
  }

  public setColumnWidth(column: number, width: number): void {
    const { workbook } = this.snapshot;
    const { columnWidths } = this.getActiveSheet();
    if (columnWidths[column] !== width) {
      this.record(updateSheet(workbook, workbook.activeId, { columnWidths: { ...columnWidths, [column]: width } }));
    }
  }

  // Sheets

  /** Show a sheet. It is not a step to undo. */
  public activateSheet(id: string): void {
    if (id !== this.snapshot.workbook.activeId) {
      this.commitDraft();
      this.show(activateSheet(this.snapshot.workbook, id));
    }
  }

  /** Show the sheet a number of tabs away, if there is one. */
  public activateNeighbor(offset: number): void {
    const { sheets, activeId } = this.snapshot.workbook;
    const neighbor = sheets[sheets.findIndex((sheet) => sheet.id === activeId) + offset];
    if (neighbor !== undefined) {
      this.activateSheet(neighbor.id);
    }
  }

  public addSheet(name: string): void {
    this.commitDraft();
    this.record(addSheet(this.snapshot.workbook, name));
  }

  /** Put the table of a file in a new sheet. */
  public openTable(name: string, table: Table): void {
    this.commitDraft();
    const sheetName = name.replace(/\.[^.]+$/, "");
    this.record(addSheet(this.snapshot.workbook, sheetName, table), { notice: { kind: "fileOpened", name, rowCount: table.length } });
  }

  public duplicateSheet(id: string): void {
    this.commitDraft();
    this.record(duplicateSheet(this.snapshot.workbook, id));
  }

  /** Rename a sheet if the name can be used, and say whether it was. A refused name leaves a notice. */
  public renameSheet(id: string, name: string): boolean {
    this.commitDraft();
    const { workbook } = this.snapshot;
    const problem = checkSheetName(workbook, id, name);
    if (problem !== null) {
      this.notify({ kind: "sheetNameRefused", problem });
      return false;
    }
    if (getSheet(workbook, id).name !== name.trim()) {
      this.record(renameSheet(workbook, id, name));
    }
    return true;
  }

  /** Move a sheet to a position among the tabs, from 0. */
  public moveSheet(id: string, position: number): void {
    this.commitDraft();
    const { workbook } = this.snapshot;
    if (workbook.sheets[position]?.id !== id) {
      this.record(moveSheet(workbook, id, position));
    }
  }

  public deleteSheet(id: string): void {
    this.commitDraft();
    const { workbook } = this.snapshot;
    this.record(deleteSheet(workbook, id), { notice: { kind: "sheetDeleted", name: getSheet(workbook, id).name } });
  }

  // Reading

  public getActiveSheet(): Sheet {
    return getSheet(this.snapshot.workbook, this.snapshot.workbook.activeId);
  }

  /** Style of the active cell. */
  public getActiveStyle(): CellStyle {
    const { row, column } = this.snapshot.selection.anchor;
    return getCellStyle(this.getActiveSheet(), row, column);
  }

  /** Text of the active cell. */
  public getActiveText(): string {
    const { row, column } = this.snapshot.selection.anchor;
    return formatCell(getCell(this.getActiveSheet().table, row, column));
  }

  /** Selected cells, with whole rows and columns cut to the cells in use. */
  public getValueRange(): CellRange {
    return resolveUsedSelection(this.getActiveSheet(), this.snapshot.selection);
  }

  /** Cells from the first one to the last ones in use. */
  public getUsedRange(): CellRange {
    return findUsedRange(this.getActiveSheet().table) ?? { top: 0, left: 0, bottom: 0, right: 0 };
  }

  private getOrigin(isExtending: boolean): CellPosition {
    const { anchor, focus } = this.snapshot.selection;
    return isExtending ? focus : anchor;
  }

  private holdCells(range: CellRange): string {
    const cells = readCells(this.getActiveSheet(), range);
    const text = formatTabSeparated(cells.table);
    this.copied = { text, cells };
    return text;
  }

  private changeCells(changes: Partial<Cells>, options: ShowOptions = {}): void {
    const { workbook } = this.snapshot;
    this.record(updateSheet(workbook, workbook.activeId, { ...changes }), options);
  }

  private record(workbook: Workbook, options: ShowOptions = {}): void {
    if (workbook !== this.snapshot.workbook) {
      this.past = [...this.past, this.snapshot.workbook].slice(-HISTORY_LIMIT);
      this.future = [];
    }
    this.show(workbook, options);
  }

  private showChange(workbook: Workbook): void {
    const before = this.snapshot.workbook.sheets.find((sheet) => sheet.id === workbook.activeId);
    const range = before === undefined ? null : findChangedRange(before, getSheet(workbook, workbook.activeId));
    this.show(workbook, range === null ? {} : { selection: selectCells(range) });
    if (range !== null) {
      this.update({ revealed: { row: range.top, column: range.left } });
    }
  }

  private show(workbook: Workbook, { notice, selection }: ShowOptions = {}): void {
    const { workbook: before, selection: current } = this.snapshot;
    this.selections.set(before.activeId, current);
    this.update({
      workbook,
      selection: selection ?? this.selections.get(workbook.activeId) ?? FIRST_CELL,
      revealed: selection === undefined ? null : { ...selection.focus },
      canUndo: this.past.length > 0,
      canRedo: this.future.length > 0,
      notice: notice ?? null,
    });
  }

  private update(changes: Partial<TableSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    for (const listener of this.listeners) {
      listener();
    }
  }
}

function createSnapshot(workbook: Workbook): TableSnapshot {
  return { workbook, selection: FIRST_CELL, revealed: null, draft: null, canUndo: false, canRedo: false, notice: null };
}

function skipHeader(table: Table, range: CellRange): CellRange {
  const first = readRange(table, { ...range, bottom: range.top }).flat();
  const isHeader = range.bottom > range.top && first.every((value) => typeof value !== "number");
  return isHeader ? { ...range, top: range.top + 1 } : range;
}

function alignRows(table: Table): Table {
  const width = countColumns(table);
  return table.map((row) => [...row, ...Array.from({ length: width - row.length }, () => null)]);
}

/** A clipboard may change line ends and drop the last one. */
function normalizeLines(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
}
