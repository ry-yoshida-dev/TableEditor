import type { TableSession } from "@table-editor/core";

/** Start a new line at the caret of a field showing the text being entered. */
export function insertLineBreak(field: HTMLTextAreaElement, session: TableSession): void {
  field.setRangeText("\n", field.selectionStart, field.selectionEnd, "end");
  session.updateDraft(field.value);
}
