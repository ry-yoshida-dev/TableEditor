import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { PopupAnchor } from "@/components/PopupAnchor.js";
import { PopupMenu } from "@/components/PopupMenu.js";

export interface CellMenuProps {
  readonly anchor: PopupAnchor;
  readonly onClose: () => void;
}

/** Commands for the selected cells. */
export function CellMenu({ anchor, onClose }: CellMenuProps): ReactElement {
  const { session, labels } = useEditor();
  const copy = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(session.copy());
      return true;
    } catch (error: unknown) {
      if (error instanceof DOMException) {
        session.notify({ kind: "clipboardRefused" });
        return false;
      }
      throw error;
    }
  };
  const cut = async (): Promise<void> => {
    if (await copy()) {
      session.cut();
    }
  };
  return (
    <PopupMenu
      anchor={anchor}
      label={labels.cellMenu}
      onClose={onClose}
      groups={[
        [
          { label: labels.cut, icon: "cut", hint: "Ctrl+X", onSelect: () => void cut() },
          { label: labels.copy, icon: "copy", hint: "Ctrl+C", onSelect: () => void copy() },
        ],
        [
          { label: labels.insertRow, icon: "insertRow", hint: "Ctrl+Shift++", onSelect: () => session.editStructure("insert", "row") },
          { label: labels.insertColumn, icon: "insertColumn", onSelect: () => session.editStructure("insert", "column") },
          { label: labels.deleteRow, icon: "deleteRow", hint: "Ctrl+-", onSelect: () => session.editStructure("delete", "row") },
          { label: labels.deleteColumn, icon: "deleteColumn", onSelect: () => session.editStructure("delete", "column") },
          { label: labels.clearValues, icon: "clear", hint: "Delete", onSelect: () => session.clearValues() },
          { label: labels.clearFormat, icon: "clearFormat", onSelect: () => session.clearFormat() },
        ],
        [
          { label: labels.sortAscending, icon: "sortAscending", onSelect: () => session.sort("ascending") },
          { label: labels.sortDescending, icon: "sortDescending", onSelect: () => session.sort("descending") },
          { label: labels.transpose, icon: "transpose", onSelect: () => session.transpose() },
        ],
      ]}
    />
  );
}
