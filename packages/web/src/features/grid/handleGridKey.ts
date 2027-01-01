import type { CellBorder, CellStep, StyleToggle, TableSession } from "@table-editor/core";
import type { KeyboardEvent } from "react";

import type { EditorContextValue } from "@/behaviors/EditorContext.js";
import { insertLineBreak } from "@/behaviors/insertLineBreak.js";

const ARROWS: Readonly<Partial<Record<string, CellStep>>> = {
  ArrowUp: { rows: -1, columns: 0 },
  ArrowDown: { rows: 1, columns: 0 },
  ArrowLeft: { rows: 0, columns: -1 },
  ArrowRight: { rows: 0, columns: 1 },
};

const STYLE_KEYS: Readonly<Partial<Record<string, StyleToggle>>> = { b: "bold", i: "italic", u: "underline", "5": "strikethrough" };

const THIN_BORDER: CellBorder = { line: "thin", color: "#000000" };

/** Commands with Ctrl and Shift, by the place of the key, as its sign depends on the layout. */
const FORMAT_KEYS: Readonly<Partial<Record<string, (session: TableSession) => void>>> = {
  Digit1: (session) => session.format({ numberFormat: { kind: "number", decimals: 2, isGrouped: true } }),
  Digit4: (session) => session.format({ numberFormat: { kind: "currency", decimals: 0, symbol: "¥" } }),
  Digit5: (session) => session.format({ numberFormat: { kind: "percent", decimals: 0 } }),
  Digit6: (session) => session.drawBorders("outside", THIN_BORDER),
  Minus: (session) => session.drawBorders("all", null),
};

/** Carry out what a key does in the grid, leaving the rest to the field holding the focus. */
export function handleGridKey(event: KeyboardEvent, editor: EditorContextValue, rowsPerPage: number): void {
  // An input method reports its own keys as "Process".
  if (event.nativeEvent.isComposing || event.key === "Process") {
    return;
  }
  const command = findCommand(event, editor, rowsPerPage);
  if (command !== null) {
    event.preventDefault();
    command();
  }
}

type Command = () => void;

function findCommand(event: KeyboardEvent, editor: EditorContextValue, rowsPerPage: number): Command | null {
  const { session, snapshot } = editor;
  const hasModifier = (event.ctrlKey || event.metaKey) && !event.altKey;
  const style = hasModifier ? STYLE_KEYS[event.key.toLowerCase()] : undefined;
  if (style !== undefined) {
    return () => session.toggleStyle(style);
  }
  if (hasModifier && /^[fh]$/i.test(event.key) && !event.shiftKey) {
    return editor.openSearch;
  }
  const format = hasModifier && event.shiftKey ? FORMAT_KEYS[event.code] : undefined;
  if (format !== undefined) {
    return () => format(session);
  }
  if (snapshot.draft !== null) {
    return findDraftCommand(event, editor);
  }
  return hasModifier ? findModifiedCommand(event, editor) : findPlainCommand(event, editor, rowsPerPage);
}

function findDraftCommand({ key, shiftKey, altKey, target }: KeyboardEvent, { session, snapshot }: EditorContextValue): Command | null {
  const leave =
    (rows: number, columns: number): Command =>
    () => {
      session.commitDraft();
      session.moveBy(rows, columns);
    };
  const step = shiftKey ? -1 : 1;
  const arrow = ARROWS[key];
  switch (key) {
    case "Enter":
      return altKey && target instanceof HTMLTextAreaElement ? (): void => insertLineBreak(target, session) : leave(step, 0);
    case "Tab":
      return leave(0, step);
    case "Escape":
      return () => session.cancelDraft();
    default:
      return arrow !== undefined && snapshot.draft?.kind === "typing" ? leave(arrow.rows, arrow.columns) : null;
  }
}

function findModifiedCommand({ key, shiftKey }: KeyboardEvent, { session, snapshot }: EditorContextValue): Command | null {
  const arrow = ARROWS[key];
  if (arrow !== undefined) {
    return () => session.jump(arrow, shiftKey);
  }
  const axis = snapshot.selection.span === "columns" ? "column" : "row";
  switch (key.toLowerCase()) {
    case "a":
      return () => session.selectAll();
    case "z":
      return () => (shiftKey ? session.redo() : session.undo());
    case "y":
      return () => session.redo();
    case "d":
      return () => session.repeatFirstRow();
    case "home":
      return () => session.goTo({ row: 0, column: 0 }, shiftKey);
    case "end": {
      const { bottom, right } = session.getUsedRange();
      return () => session.goTo({ row: bottom, column: right }, shiftKey);
    }
    case "-":
      return () => session.editStructure("delete", axis);
    // The plus sign is on different keys: with Shift on ";" in a Japanese layout.
    case "+":
      return () => session.editStructure("insert", axis);
    default:
      return null;
  }
}

function findPlainCommand(event: KeyboardEvent, { session, snapshot, labels }: EditorContextValue, rowsPerPage: number): Command | null {
  const { key, shiftKey, altKey } = event;
  const arrow = ARROWS[key];
  if (arrow !== undefined) {
    return () => session.moveBy(arrow.rows, arrow.columns, shiftKey);
  }
  const { anchor, focus } = snapshot.selection;
  const step = shiftKey ? -1 : 1;
  switch (key) {
    case "Enter":
      return () => session.moveBy(step, 0);
    case "Tab":
      return () => session.moveBy(0, step);
    case "F2":
      return () => session.editActiveCell();
    case "F11":
      return shiftKey ? (): void => session.addSheet(labels.sheetName(snapshot.workbook.sheets.length + 1)) : null;
    case "Escape":
      return () => session.cancelPainting();
    case "Delete":
    case "Backspace":
      return () => session.clearValues();
    case "Home":
      return () => session.goTo({ row: (shiftKey ? focus : anchor).row, column: 0 }, shiftKey);
    case "PageDown":
      return () => (altKey ? session.activateNeighbor(1) : session.moveBy(rowsPerPage, 0, shiftKey));
    case "PageUp":
      return () => (altKey ? session.activateNeighbor(-1) : session.moveBy(-rowsPerPage, 0, shiftKey));
    default:
      return null;
  }
}
