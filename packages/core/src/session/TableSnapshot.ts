import type { Workbook } from "../Workbook.js";
import type { CellPosition, Selection } from "./Selection.js";
import type { TableNotice } from "./TableNotice.js";

/** Text being entered into the active cell. */
export interface CellDraft {
  /** Arrow keys leave a cell started by typing, and move inside the text of one opened for editing. */
  readonly kind: "typing" | "editing";
  readonly text: string;
}

/** State of a {@link TableSession} at one time. */
export interface TableSnapshot {
  readonly workbook: Workbook;
  /** Selection of the active sheet. */
  readonly selection: Selection;
  /** Cell to bring into view; a new object each time it is to be done, and null when the view stays. */
  readonly revealed: CellPosition | null;
  readonly draft: CellDraft | null;
  /** Whether the next cells selected with the pointer take over copied styles. */
  readonly isPainting: boolean;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly notice: TableNotice | null;
}
