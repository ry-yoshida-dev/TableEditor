import { type Cells, editCellsStructure } from "./Cells.js";
import { type MergedRanges, moveMerges } from "./mergedRanges.js";
import type { StructureEdit } from "./structureEdit.js";
import type { Table } from "./Table.js";

/** Layout of a sheet nothing was changed in. */
const PLAIN_LAYOUT = { styles: [], columnWidths: {}, rowHeights: {}, frozenRowCount: 0, frozenColumnCount: 0, merges: [] } as const;

/** One named table of a workbook. */
export interface Sheet extends Cells {
  /** Stays the same when the sheet is renamed or moved, so that other data can refer to it. */
  readonly id: string;
  readonly name: string;
  /** Widths in pixels of the columns that differ from the default, by column number from 0. */
  readonly columnWidths: Readonly<Record<number, number>>;
  /** Heights in pixels of the rows that were given one, by row number from 0. */
  readonly rowHeights: Readonly<Record<number, number>>;
  /** Number of rows at the top that stay in view. */
  readonly frozenRowCount: number;
  /** Number of columns at the left that stay in view. */
  readonly frozenColumnCount: number;
  readonly merges: MergedRanges;
}

/** Sheet to be added to a workbook, which gives it its id. */
export type SheetContent = Omit<Sheet, "id">;

/** Sheets in the order of their tabs; there is always at least one. */
export interface Workbook {
  readonly sheets: readonly Sheet[];
  readonly activeId: string;
}

/** Why a name cannot be given to a sheet. */
export type SheetNameProblem = "empty" | "tooLong" | "invalidCharacter" | "taken";

/** Longest name of a sheet, the same as in Excel so that a workbook can be exported. */
export const MAXIMUM_SHEET_NAME_LENGTH = 31;

/** Raised when a workbook has no sheet of an id. */
export class SheetNotFoundError extends RangeError {
  public constructor(id: string) {
    super(`The workbook has no sheet with the id ${id}.`);
    this.name = "SheetNotFoundError";
  }
}

/** Workbook of one sheet. */
export function createWorkbook(name: string, table: Table = []): Workbook {
  return { sheets: [{ id: "sheet-1", name, table, ...PLAIN_LAYOUT }], activeId: "sheet-1" };
}

/**
 * Sheet of an id.
 *
 * @throws {SheetNotFoundError} If there is none. So do the other functions taking an id.
 */
export function getSheet(workbook: Workbook, id: string): Sheet {
  const sheet = workbook.sheets.find((one) => one.id === id);
  if (sheet === undefined) {
    throw new SheetNotFoundError(id);
  }
  return sheet;
}

/** Show a sheet. */
export function activateSheet(workbook: Workbook, id: string): Workbook {
  return { ...workbook, activeId: getSheet(workbook, id).id };
}

/** Change the cells or the layout of a sheet. */
export function updateSheet(workbook: Workbook, id: string, changes: Partial<Omit<Sheet, "id" | "name">>): Workbook {
  const changed = { ...getSheet(workbook, id), ...changes };
  return { ...workbook, sheets: workbook.sheets.map((sheet) => (sheet.id === id ? changed : sheet)) };
}

/** Insert or delete rows or columns of a sheet, moving widths and heights along. */
export function editSheetStructure(workbook: Workbook, id: string, edit: StructureEdit): Workbook {
  const sheet = getSheet(workbook, id);
  return updateSheet(workbook, id, {
    ...editCellsStructure(sheet, edit),
    merges: moveMerges(sheet.merges, edit),
    ...(edit.axis === "column"
      ? { columnWidths: moveSizes(sheet.columnWidths, edit), frozenColumnCount: moveFrozen(sheet.frozenColumnCount, edit) }
      : { rowHeights: moveSizes(sheet.rowHeights, edit), frozenRowCount: moveFrozen(sheet.frozenRowCount, edit) }),
  });
}

/** Add a sheet right of the active one and show it. A number is added to the name when it is taken. */
export function addSheet(workbook: Workbook, name: string, table: Table = []): Workbook {
  return insertAfter(workbook, workbook.activeId, { name: findFreeName(workbook, name), table, ...PLAIN_LAYOUT });
}

/** Add sheets right of the active one and show the first. Numbers are added to names that are taken. */
export function addSheets(workbook: Workbook, sheets: readonly SheetContent[]): Workbook {
  const added = sheets.reduce(
    (current, sheet) => insertAfter(current, current.activeId, { ...sheet, name: findFreeName(current, sheet.name) }),
    workbook,
  );
  const first = added.sheets[workbook.sheets.indexOf(getSheet(workbook, workbook.activeId)) + 1];
  return first === undefined || sheets.length === 0 ? workbook : activateSheet(added, first.id);
}

/** Add a copy of a sheet right of it and show it. */
export function duplicateSheet(workbook: Workbook, id: string): Workbook {
  const sheet = getSheet(workbook, id);
  return insertAfter(workbook, id, { ...sheet, name: findFreeName(workbook, sheet.name) });
}

/** Problem with naming a sheet, or null when the name can be used. Letter case does not tell names apart. */
export function checkSheetName(workbook: Workbook, id: string, name: string): SheetNameProblem | null {
  const trimmed = name.trim();
  if (trimmed === "") {
    return "empty";
  }
  if (trimmed.length > MAXIMUM_SHEET_NAME_LENGTH) {
    return "tooLong";
  }
  if (/[\\/?*[\]:]/.test(trimmed)) {
    return "invalidCharacter";
  }
  return workbook.sheets.some((sheet) => sheet.id !== id && isSameName(sheet.name, trimmed)) ? "taken" : null;
}

/**
 * Rename a sheet.
 *
 * @throws {RangeError} If {@link checkSheetName} finds a problem with the name.
 */
export function renameSheet(workbook: Workbook, id: string, name: string): Workbook {
  const problem = checkSheetName(workbook, id, name);
  if (problem !== null) {
    throw new RangeError(`The sheet cannot be named ${JSON.stringify(name)}: ${problem}.`);
  }
  const renamed = { ...getSheet(workbook, id), name: name.trim() };
  return { ...workbook, sheets: workbook.sheets.map((sheet) => (sheet.id === id ? renamed : sheet)) };
}

/** Move a sheet to a position among the tabs, from 0. */
export function moveSheet(workbook: Workbook, id: string, position: number): Workbook {
  const moved = getSheet(workbook, id);
  const rest = workbook.sheets.filter((sheet) => sheet.id !== id);
  return { ...workbook, sheets: [...rest.slice(0, position), moved, ...rest.slice(position)] };
}

/** Delete a sheet, showing its neighbor when it was shown. The last sheet is kept. */
export function deleteSheet(workbook: Workbook, id: string): Workbook {
  const index = workbook.sheets.indexOf(getSheet(workbook, id));
  const sheets = workbook.sheets.filter((sheet) => sheet.id !== id);
  const neighbor = sheets[Math.min(index, sheets.length - 1)];
  if (neighbor === undefined) {
    return workbook;
  }
  return { sheets, activeId: workbook.activeId === id ? neighbor.id : workbook.activeId };
}

function insertAfter(workbook: Workbook, id: string, content: SheetContent): Workbook {
  const index = workbook.sheets.indexOf(getSheet(workbook, id)) + 1;
  const taken = new Set(workbook.sheets.map((sheet) => sheet.id));
  let number = workbook.sheets.length + 1;
  while (taken.has(`sheet-${number}`)) {
    number += 1;
  }
  const added: Sheet = { ...content, id: `sheet-${number}` };
  return { sheets: [...workbook.sheets.slice(0, index), added, ...workbook.sheets.slice(index)], activeId: added.id };
}

function findFreeName(workbook: Workbook, wanted: string): string {
  const base = wanted.replace(/[\\/?*[\]:]/g, " ").trim() || "Sheet";
  const isTaken = (name: string): boolean => workbook.sheets.some((sheet) => isSameName(sheet.name, name));
  let name = base.slice(0, MAXIMUM_SHEET_NAME_LENGTH).trim();
  for (let number = 2; isTaken(name); number += 1) {
    const suffix = ` (${number})`;
    name = base.slice(0, MAXIMUM_SHEET_NAME_LENGTH - suffix.length).trim() + suffix;
  }
  return name;
}

function isSameName(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

function moveFrozen(frozenCount: number, { kind, at, count }: StructureEdit): number {
  switch (kind) {
    case "insert":
      return at < frozenCount ? frozenCount + count : frozenCount;
    case "delete":
      return frozenCount - Math.min(Math.max(frozenCount - at, 0), count);
  }
}

function moveSizes(widths: Sheet["columnWidths"], { kind, at, count }: StructureEdit): Sheet["columnWidths"] {
  return Object.fromEntries(
    Object.entries(widths).flatMap(([key, width]): (readonly [number, number])[] => {
      const column = Number(key);
      if (column < at) {
        return [[column, width]];
      }
      switch (kind) {
        case "insert":
          return [[column + count, width]];
        case "delete":
          return column < at + count ? [] : [[column - count, width]];
      }
    }),
  );
}
