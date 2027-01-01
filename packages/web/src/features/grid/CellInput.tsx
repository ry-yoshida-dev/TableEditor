import { type CellPosition, formatRange, getCell } from "@table-editor/core";
import { type ClipboardEvent, type ReactElement, type RefObject, useLayoutEffect } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";

import { handleGridKey } from "./handleGridKey.js";
import { toCellCss } from "./toCellCss.js";

export interface CellInputProps {
  readonly inputRef: RefObject<HTMLTextAreaElement | null>;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  /** How far Page Up and Page Down go. */
  readonly rowsPerPage: number;
}

const BORDER_ALLOWANCE = 4;

/**
 * Field over the active cell.
 *
 * It always has the focus while the grid is used and is invisible until something is entered, so that an input method
 * starts composing on the first key.
 */
export function CellInput({ inputRef, left, top, width, height, rowsPerPage }: CellInputProps): ReactElement {
  const editor = useEditor();
  const { session, snapshot, labels } = editor;
  const { draft, selection } = snapshot;
  const text = draft?.text ?? "";
  const isEditing = draft !== null;

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input !== null) {
      input.style.width = `${width}px`;
      input.style.width = `${isEditing ? Math.max(width, input.scrollWidth + BORDER_ALLOWANCE) : width}px`;
    }
  }, [inputRef, text, width, isEditing]);

  const { row, column }: CellPosition = selection.anchor;
  const sheet = session.getActiveSheet();
  const handleCopy = (event: ClipboardEvent, read: () => string): void => {
    if (!isEditing) {
      event.preventDefault();
      event.clipboardData.setData("text/plain", read());
    }
  };
  return (
    <textarea
      ref={inputRef}
      className="te-cell-input"
      data-editing={isEditing}
      aria-label={labels.cell(formatRange({ top: row, left: column, bottom: row, right: column }), session.getActiveText())}
      rows={1}
      spellCheck={false}
      autoComplete="off"
      style={{ ...toCellCss(getCell(sheet.styles, row, column)), left, top, height, lineHeight: `${height - 6}px` }}
      value={text}
      onCompositionStart={() => {
        if (!isEditing) {
          session.startDraft("typing", "");
        }
      }}
      onChange={({ currentTarget }) =>
        isEditing ? session.updateDraft(currentTarget.value) : session.startDraft("typing", currentTarget.value)
      }
      onKeyDown={(event) => handleGridKey(event, editor, rowsPerPage)}
      onCopy={(event) => handleCopy(event, () => session.copy())}
      onCut={(event) => handleCopy(event, () => session.cut())}
      onPaste={(event) => {
        if (!isEditing) {
          event.preventDefault();
          session.paste(event.clipboardData.getData("text/plain"));
        }
      }}
    />
  );
}
