import { parseRange } from "@table-editor/core";
import { type ReactElement, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { insertLineBreak } from "@/behaviors/insertLineBreak.js";

/** Address of the selected cells, where others can be entered, and the value of the active cell. */
export function ValueBar(): ReactElement {
  const { session, snapshot, labels, isReadOnly, focusGrid } = useEditor();
  const [address, setAddress] = useState<string | null>(null);
  const { draft } = snapshot;
  const goToAddress = (text: string): void => {
    const range = parseRange(text);
    if (range === null) {
      session.notify({ kind: "rangeRefused" });
      return;
    }
    session.selectRange(range);
    focusGrid();
  };
  return (
    <div className="te-value-bar">
      <input
        className="te-address"
        aria-label={labels.rangeField}
        title={labels.rangeField}
        autoComplete="off"
        value={address ?? session.getAddress()}
        onFocus={({ currentTarget }) => currentTarget.select()}
        onBlur={() => setAddress(null)}
        onChange={({ currentTarget }) => setAddress(currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            // The cell taking the focus would otherwise get the line break.
            event.preventDefault();
            goToAddress(event.currentTarget.value);
          } else if (event.key === "Escape") {
            focusGrid();
          }
        }}
      />
      <textarea
        className="te-value"
        rows={1}
        aria-label={labels.valueField}
        readOnly={isReadOnly}
        autoComplete="off"
        value={draft?.text ?? session.getActiveText()}
        onFocus={() => {
          if (draft === null && !isReadOnly) {
            session.editActiveCell();
          }
        }}
        onBlur={() => session.commitDraft()}
        onChange={({ currentTarget }) => session.updateDraft(currentTarget.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) {
            return;
          }
          if (event.key === "Enter" && event.altKey) {
            event.preventDefault();
            insertLineBreak(event.currentTarget, session);
          } else if (event.key === "Enter") {
            event.preventDefault();
            session.commitDraft();
            session.moveBy(1, 0);
            focusGrid();
          } else if (event.key === "Escape") {
            session.cancelDraft();
            focusGrid();
          }
        }}
      />
    </div>
  );
}
