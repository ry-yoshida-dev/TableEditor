import { formatRange, normalizeRange, type CellRange } from "../CellRange.js";
import { type BorderPlacement, borderCells } from "../borderCells.js";
import { type Cells, clearCells, fillCells, readCells, sortCells, toPlainTable, transposeCells, writeCells } from "../Cells.js";
import { type CellBorder, type CellStyle, DEFAULT_CELL_STYLE, formatCells, getCellStyle } from "../CellStyle.js";
import { parseCellText } from "../cellText.js";
import { parseDate } from "../dateText.js";
import { formatTabSeparated, parseTabSeparated } from "../delimitedText.js";
import type { FillDirection } from "../fillRange.js";
import { findChangedRange } from "../findChangedRange.js";
import { joinCells } from "../mergeCells.js";
import {
  clearHidden,
  expandRange,
  findMerge,
  isOverlapping,
  type MergedRanges,
  removeMerges,
  repeatMerges,
  replaceMerges,
  shiftMerges,
} from "../mergedRanges.js";
import { changeDecimals, formatPlain } from "../numberFormat.js";
import type { SortDirection } from "../sortRows.js";
import type { StructureEdit } from "../structureEdit.js";
import { clearRange, countColumns, findUsedRange, getCell, type Grid, readRange, type Table, writeBlock } from "../Table.js";
import {
  activateSheet,
  addSheet,
  addSheets,
  checkSheetName,
  deleteSheet,
  duplicateSheet,
  editSheetStructure,
  getSheet,
  moveSheet,
  renameSheet,
  type Sheet,
  type SheetContent,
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
import { replaceInValue, type SearchQuery, searchTable } from "./searchTable.js";
import type { TableNotice } from "./TableNotice.js";
import type { CellDraft, TableSnapshot } from "./TableSnapshot.js";

/** Called after rows or columns of a sheet were inserted or deleted, before the snapshot changes. */
export type StructureListener = (sheetId: string, edit: StructureEdit) => void;

/** Style properties that are on or off. */
export type StyleToggle = "bold" | "italic" | "underline" | "strikethrough" | "isWrapped";

/** How a selection is merged: into one cell with the text in its center or as it was, or one cell for each row. */
export type MergeKind = "center" | "all" | "rows";

type SheetChanges = Partial<Cells & Pick<Sheet, "merges">>;

interface ClipboardCells {
  readonly text: string;
  readonly cells: Cells;
  /** Merged ranges counted from the first cell copied. */
  readonly merges: MergedRanges;
}

interface ShowOptions {
  readonly notice?: TableNotice | null;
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
  private copied: ClipboardCells | null = null;
  private painted: Grid<CellStyle> | null = null;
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
    const { row, column } = this.getStart({ rows: Math.sign(rows), columns: Math.sign(columns) }, isExtending);
    this.goTo({ row: row + rows, column: column + columns }, isExtending);
  }

  /** Move as Ctrl and an arrow key do, see {@link findJump}. */
  public jump(step: CellStep, isExtending = false): void {
    this.goTo(findJump(this.getActiveSheet().table, this.getStart(step, isExtending), step), isExtending);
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
    const { draft } = this.snapshot;
    if (draft === null) {
      return;
    }
    const isUnchanged = draft.text === this.getActiveText();
    this.update({ draft: null });
    if (isUnchanged) {
      return;
    }
    const { row, column } = this.getActiveCell();
    const { table, styles } = this.getActiveSheet();
    const isDated = getCell(styles, row, column)?.numberFormat?.kind === "date";
    const value = (isDated ? parseDate(draft.text) : null) ?? parseCellText(draft.text);
    if (value !== getCell(table, row, column)) {
      const changed: Cells = { table: writeBlock(table, row, column, [[value]]), styles };
      const hasLines = typeof value === "string" && value.includes("\n");
      this.changeCells(
        hasLines ? formatCells(changed, { top: row, left: column, bottom: row, right: column }, { isWrapped: true }) : changed,
      );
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
    const sheet = this.getActiveSheet();
    this.changeCells({ ...clearCells(sheet, range), merges: removeMerges(sheet.merges, range) });
    return text;
  }

  /** Write tab-separated text from the first selected cell, or one value into every selected cell. */
  public paste(text: string): void {
    this.commitDraft();
    const isOwn = this.copied !== null && normalizeLines(this.copied.text) === normalizeLines(text);
    const own = isOwn ? this.copied : null;
    const block = own?.cells ?? { table: alignRows(parseTabSeparated(text)), styles: null };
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
    const target: CellRange = { top, left, bottom: top + rowCount - 1, right: left + columnCount - 1 };
    const written =
      block.styles === null
        ? { table: writeBlock(sheet.table, top, left, table) }
        : writeCells(sheet, top, left, { table, styles: spread(block.styles) });
    // One value goes into merged cells; several would be hidden by them.
    const merges = isSingle ? sheet.merges : replaceMerges(sheet.merges, target, shiftMerges(own?.merges ?? [], top, left));
    this.changeCells({ ...written, merges }, { notice: { kind: "pasted", rowCount, columnCount }, selection: selectCells(target) });
  }

  // Cells

  /** Empty the selected cells, keeping their styles. */
  public clearValues(): void {
    this.commitDraft();
    this.changeCells({ table: clearRange(this.getActiveSheet().table, this.getValueRange()) });
  }

  /** Change some properties of the style of the selected cells. Text being entered goes on. */
  public format(change: Partial<CellStyle>): void {
    this.changeStyles((cells, range) => formatCells(cells, range, change));
  }

  /** Turn a style property on or off in the selected cells, by what the active cell has. */
  public toggleStyle(property: StyleToggle): void {
    this.format({ [property]: !this.getActiveStyle()[property] });
  }

  public clearFormat(): void {
    this.changeStyles((cells, range) => formatCells(borderCells(cells, range, "all", null), range, DEFAULT_CELL_STYLE));
  }

  /** Draw lines of the selection, or remove them with a null border, see {@link borderCells}. */
  public drawBorders(placement: BorderPlacement, border: CellBorder | null): void {
    const { merges } = this.getActiveSheet();
    this.changeStyles((cells, range) =>
      merges
        .filter((merge) => isOverlapping(merge, range))
        .reduce<Cells>((drawn, merge) => borderCells(drawn, merge, "inside", null), borderCells(cells, range, placement, border)),
    );
  }

  /** Show one decimal more or less in the selected cells. */
  public changeDecimals(step: 1 | -1): void {
    const { row, column } = this.getActiveCell();
    const value = getCell(this.getActiveSheet().table, row, column);
    this.format({ numberFormat: changeDecimals(this.getActiveStyle().numberFormat, value, step) });
  }

  /** Take the styles of the selection, to be given to other cells by {@link paintStyles}. */
  public startPainting(): void {
    this.painted = readRange(this.getActiveSheet().styles, this.getValueRange());
    this.update({ isPainting: true });
  }

  public cancelPainting(): void {
    this.painted = null;
    if (this.snapshot.isPainting) {
      this.update({ isPainting: false });
    }
  }

  /** Give the styles taken to the selection, repeating them to fill it. One cell stands for a range as large as theirs. */
  public paintStyles(): void {
    const styles = this.painted;
    this.cancelPainting();
    if (styles === null) {
      return;
    }
    const { top, left, bottom, right } = this.getValueRange();
    const isSingle = top === bottom && left === right;
    const rowCount = isSingle ? styles.length : bottom - top + 1;
    const columnCount = isSingle ? countColumns(styles) : right - left + 1;
    const block = Array.from({ length: rowCount }, (_row, row) =>
      Array.from({ length: columnCount }, (_column, column) => getCell(styles, row % styles.length, column % countColumns(styles))),
    );
    this.changeCells(
      { styles: writeBlock(this.getActiveSheet().styles, top, left, block) },
      { selection: selectCells({ top, left, bottom: top + rowCount - 1, right: left + columnCount - 1 }) },
    );
  }

  // Search

  /** Go to the next or the previous cell holding what is looked for, from the active cell and around the ends. */
  public findNext(query: SearchQuery, step: 1 | -1 = 1): void {
    this.commitDraft();
    const active = this.getActiveCell();
    const found = searchTable(toPlainTable(this.getActiveSheet()), query);
    const ordered = step === 1 ? found : found.toReversed();
    const isBeyond = ({ row, column }: CellPosition): boolean => step * (row - active.row || column - active.column) > 0;
    const next = ordered.find(isBeyond) ?? ordered[0];
    if (next === undefined) {
      this.notify({ kind: "notFound" });
    } else {
      this.goTo(next);
    }
  }

  /** Replace in the active cell if it holds what is looked for, and go to the next one. */
  public replaceNext(query: SearchQuery, replacement: string): void {
    this.commitDraft();
    const { row, column } = this.getActiveCell();
    const { table } = this.getActiveSheet();
    const value = getCell(table, row, column);
    const replaced = replaceInValue(value, query, replacement);
    if (replaced !== value) {
      this.changeCells({ table: writeBlock(table, row, column, [[replaced]]) });
    }
    this.findNext(query);
  }

  /** Replace in every cell of the sheet, as one step to undo. */
  public replaceAll(query: SearchQuery, replacement: string): void {
    this.commitDraft();
    const { table } = this.getActiveSheet();
    let cellCount = 0;
    const replaced = table.map((cells) =>
      cells.map((value) => {
        const changed = replaceInValue(value, query, replacement);
        cellCount += changed === value ? 0 : 1;
        return changed;
      }),
    );
    if (cellCount === 0) {
      this.notify({ kind: "notFound" });
    } else {
      this.changeCells({ table: replaced }, { notice: { kind: "replaced", cellCount } });
    }
  }

  /** Continue the selection down or to the right, see {@link fillCells}. */
  public fill(direction: FillDirection, count: number): void {
    this.commitDraft();
    const source = this.getValueRange();
    if (count < 1) {
      return;
    }
    const filled = direction === "down" ? { ...source, bottom: source.bottom + count } : { ...source, right: source.right + count };
    const sheet = this.getActiveSheet();
    const added = direction === "down" ? { ...filled, top: source.bottom + 1 } : { ...filled, left: source.right + 1 };
    const merges = replaceMerges(sheet.merges, added, repeatMerges(sheet.merges, source, direction, count));
    this.changeCells(
      { ...fillCells(sheet, source, direction, count), merges },
      { notice: { kind: "filled" }, selection: selectCells(filled) },
    );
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
    const { column } = this.getActiveCell();
    const selected = this.getValueRange();
    const isAll = selected.top === selected.bottom || selection.span === "columns";
    const range = isAll ? skipHeader(sheet.table, this.getUsedRange()) : selected;
    if (sheet.merges.some((merge) => isOverlapping(merge, range))) {
      this.notify({ kind: "mergedRefused" });
      return;
    }
    this.changeCells(sortCells(sheet, range, column, direction), { notice: { kind: "sorted", range, column, direction } });
  }

  /** Swap the rows and columns of the selection. */
  public transpose(): void {
    this.commitDraft();
    const sheet = this.getActiveSheet();
    const source = this.getValueRange();
    const { cells, range } = transposeCells(sheet, source);
    const turned = sheet.merges
      .filter((merge) => isOverlapping(merge, source))
      .map(({ top, left, bottom, right }) => ({
        top: source.top + left - source.left,
        left: source.left + top - source.top,
        bottom: source.top + right - source.left,
        right: source.left + bottom - source.top,
      }));
    const merges = replaceMerges(removeMerges(sheet.merges, source), range, turned);
    this.changeCells({ ...cells, merges }, { notice: { kind: "transposed" }, selection: selectCells(range) });
  }

  /** Show the selection as one cell, or as one for each row. Its first value remains. */
  public mergeCells(kind: MergeKind): void {
    this.commitDraft();
    const sheet = this.getActiveSheet();
    const range = this.getValueRange();
    const { top, left, bottom, right } = range;
    const isByRow = kind === "rows";
    if (left === right && (isByRow || top === bottom)) {
      return;
    }
    const added = isByRow
      ? Array.from({ length: bottom - top + 1 }, (_row, row) => ({ ...range, top: top + row, bottom: top + row }))
      : [range];
    const change = kind === "center" ? { horizontalAlignment: "center" as const } : {};
    const joined = added.reduce<Cells>((cells, merge) => joinCells(cells, merge, change), sheet);
    const countValues = ({ table }: Cells): number =>
      readRange(table, range)
        .flat()
        .filter((value) => value !== null).length;
    const droppedCount = countValues(sheet) - countValues(joined);
    this.changeCells(
      { table: joined.table, styles: joined.styles, merges: replaceMerges(sheet.merges, range, added) },
      { notice: droppedCount > 0 ? { kind: "merged", droppedCount } : null, selection: this.snapshot.selection },
    );
  }

  /** Split the merged cells of the selection. */
  public unmergeCells(): void {
    this.commitDraft();
    const { selection } = this.snapshot;
    const range = this.getValueRange();
    this.changeCells(
      { merges: removeMerges(this.getActiveSheet().merges, range) },
      { selection: selection.span === "cells" ? selectCells(range) : selection },
    );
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

  /** Give columns widths in pixels. */
  public setColumnWidths(widths: Readonly<Record<number, number>>): void {
    this.changeSizes("columnWidths", widths);
  }

  /** Give rows heights in pixels, or null to have them fit their text again. */
  public setRowHeights(heights: Readonly<Record<number, number | null>>): void {
    this.changeSizes("rowHeights", heights);
  }

  /** Keep a number of rows and columns from the first ones in view. */
  public freeze(frozenRowCount: number, frozenColumnCount: number): void {
    this.commitDraft();
    const { workbook } = this.snapshot;
    this.record(updateSheet(workbook, workbook.activeId, { frozenRowCount, frozenColumnCount }));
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

  /** Put the sheets of a file beside the active one. */
  public openSheets(name: string, sheets: readonly SheetContent[], formulaCount = 0): void {
    this.commitDraft();
    this.record(addSheets(this.snapshot.workbook, sheets), {
      notice: { kind: "workbookOpened", name, sheetCount: sheets.length, formulaCount },
    });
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

  /** Cell that is edited by typing: that of the anchor, or the first one of the merged cells there. */
  public getActiveCell(): CellPosition {
    const { row, column } = this.snapshot.selection.anchor;
    const merge = findMerge(this.getActiveSheet().merges, row, column);
    return merge === null ? { row, column } : { row: merge.top, column: merge.left };
  }

  /** Style of the active cell. */
  public getActiveStyle(): CellStyle {
    const { row, column } = this.getActiveCell();
    return getCellStyle(this.getActiveSheet(), row, column);
  }

  /** Text of the active cell to be edited. */
  public getActiveText(): string {
    const { row, column } = this.getActiveCell();
    return formatPlain(getCell(this.getActiveSheet().table, row, column), this.getActiveStyle().numberFormat);
  }

  /** Selected cells, with whole rows and columns cut to the cells in use. */
  public getValueRange(): CellRange {
    const sheet = this.getActiveSheet();
    return this.avoidCuts(resolveUsedSelection(sheet, this.snapshot.selection));
  }

  /** Selected cells; whole rows and columns reach the end of the grid. */
  public getSelectedRange(): CellRange {
    const { selection } = this.snapshot;
    return this.avoidCuts(resolveSelection(selection, measureGrid(this.getActiveSheet(), selection)));
  }

  /** Address of the selected cells; merged cells have that of their first one. */
  public getAddress(): string {
    const range = this.getValueRange();
    const merge = findMerge(this.getActiveSheet().merges, range.top, range.left);
    const isOne = merge !== null && merge.bottom === range.bottom && merge.right === range.right;
    return formatRange(isOne ? { ...range, bottom: range.top, right: range.left } : range);
  }

  /** Cells from the first one to the last ones in use. */
  public getUsedRange(): CellRange {
    return findUsedRange(this.getActiveSheet().table) ?? { top: 0, left: 0, bottom: 0, right: 0 };
  }

  /** Cell a move starts from: the last one in its direction when cells are merged. */
  private getStart({ rows, columns }: { readonly rows: number; readonly columns: number }, isExtending: boolean): CellPosition {
    const { anchor, focus } = this.snapshot.selection;
    const { row, column } = isExtending ? focus : anchor;
    const merge = findMerge(this.getActiveSheet().merges, row, column);
    if (merge === null) {
      return { row, column };
    }
    return {
      row: rows === 0 ? row : rows > 0 ? merge.bottom : merge.top,
      column: columns === 0 ? column : columns > 0 ? merge.right : merge.left,
    };
  }

  /** Range grown to hold merged cells as a whole. Whole rows and columns stay as they were selected. */
  private avoidCuts(range: CellRange): CellRange {
    return this.snapshot.selection.span === "cells" ? expandRange(this.getActiveSheet().merges, range) : range;
  }

  private holdCells(range: CellRange): string {
    const sheet = this.getActiveSheet();
    const cells = readCells(sheet, range);
    const text = formatTabSeparated(toPlainTable(cells));
    const merges = sheet.merges.filter((merge) => isOverlapping(merge, range));
    this.copied = { text, cells, merges: shiftMerges(merges, -range.top, -range.left) };
    return text;
  }

  private changeSizes(property: "columnWidths" | "rowHeights", changes: Readonly<Record<number, number | null>>): void {
    const { workbook } = this.snapshot;
    const before: Readonly<Record<string, number>> = this.getActiveSheet()[property];
    if (Object.entries(changes).some(([index, size]) => (before[index] ?? null) !== size)) {
      const merged = Object.entries({ ...before, ...changes }).flatMap(([index, size]) => (size === null ? [] : [[index, size] as const]));
      this.record(updateSheet(workbook, workbook.activeId, { [property]: Object.fromEntries(merged) }));
    }
  }

  private changeStyles(change: (cells: Cells, range: CellRange) => Cells): void {
    const sheet = this.getActiveSheet();
    const changed = change(sheet, this.getSelectedRange());
    if (findChangedRange(sheet, changed) !== null) {
      this.changeCells(changed);
    }
  }

  private changeCells(changes: SheetChanges, options: ShowOptions = {}): void {
    const { workbook } = this.snapshot;
    const { table, merges } = { ...this.getActiveSheet(), ...changes };
    this.record(updateSheet(workbook, workbook.activeId, { ...changes, table: clearHidden(table, merges) }), options);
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
  return { workbook, selection: FIRST_CELL, revealed: null, draft: null, isPainting: false, canUndo: false, canRedo: false, notice: null };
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
