import { formatRange, getCell, type VerticalAlignment } from "@table-editor/core";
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
/** The line below a cell is not part of the place its text is in. */
const CELL_LINE = 1;

/** Share of the free height of a cell that is above its text. */
const SHARES_ABOVE: Readonly<Record<VerticalAlignment, number>> = { top: 0, middle: 0.5, bottom: 1 };

interface FieldShape {
  readonly width: number;
  readonly height: number;
  readonly isWrapped: boolean;
  readonly verticalAlignment: VerticalAlignment;
  readonly isEditing: boolean;
}

/**
 * Field over the active cell.
 *
 * It always has the focus while the grid is used and is invisible until something is entered, so that an input method
 * starts composing on the first key.
 */
export function CellInput({ inputRef, left, top, width, height, rowsPerPage }: CellInputProps): ReactElement {
  const editor = useEditor();
  const { session, snapshot, labels, isReadOnly } = editor;
  const { draft } = snapshot;
  const text = draft?.text ?? "";
  const isEditing = draft !== null;

  const { row, column } = session.getActiveCell();
  const sheet = session.getActiveSheet();
  const style = getCell(sheet.styles, row, column);
  const isWrapped = style?.isWrapped ?? false;
  const verticalAlignment = style?.verticalAlignment ?? "middle";

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input !== null) {
      fitToText(input, { width, height, isWrapped, verticalAlignment, isEditing });
    }
  }, [inputRef, text, width, height, isEditing, isWrapped, verticalAlignment, style]);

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
      readOnly={isReadOnly}
      spellCheck={false}
      autoComplete="off"
      style={{ ...toCellCss(style), left, top }}
      value={text}
      onCompositionStart={() => {
        if (!isEditing && !isReadOnly) {
          session.startDraft("typing", "");
        }
      }}
      onChange={({ currentTarget }) =>
        isEditing ? session.updateDraft(currentTarget.value) : session.startDraft("typing", currentTarget.value)
      }
      onKeyDown={(event) => handleGridKey(event, editor, rowsPerPage)}
      onCopy={(event) => handleCopy(event, () => session.copy())}
      onCut={(event) => handleCopy(event, () => (isReadOnly ? session.copy() : session.cut()))}
      onPaste={(event) => {
        if (!isEditing && !isReadOnly) {
          event.preventDefault();
          session.paste(event.clipboardData.getData("text/plain"));
        }
      }}
    />
  );
}

/** Grow the field with its text, and put the text where the cell has it. */
function fitToText(input: HTMLTextAreaElement, { width, height, isWrapped, verticalAlignment, isEditing }: FieldShape): void {
  Object.assign(input.style, { width: `${width}px`, height: `${height}px`, paddingTop: "0" });
  if (!isEditing) {
    return;
  }
  if (!isWrapped) {
    // A field is never said to hold less than its own width.
    input.style.width = "0";
    input.style.width = `${Math.max(width, input.scrollWidth + BORDER_ALLOWANCE)}px`;
  }
  input.style.height = "0";
  const textHeight = input.scrollHeight;
  const spare = Math.max(height - CELL_LINE - textHeight, 0);
  input.style.paddingTop = `${spare * SHARES_ABOVE[verticalAlignment]}px`;
  input.style.height = `${Math.max(height, textHeight)}px`;
}
