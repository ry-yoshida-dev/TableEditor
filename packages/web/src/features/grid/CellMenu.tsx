import { type MenuItem, type PopupAnchor, PopupMenu } from "@style-controls/web";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

export interface CellMenuProps {
  readonly anchor: PopupAnchor;
  readonly onClose: () => void;
}

/** Commands for the selected cells. */
export function CellMenu({ anchor, onClose }: CellMenuProps): ReactElement {
  const { session, labels, isReadOnly } = useEditor();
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
  const copyItem: MenuItem = { label: labels.copy, icon: <Icon name="copy" />, hint: "Ctrl+C", onSelect: () => void copy() };
  if (isReadOnly) {
    return <PopupMenu anchor={anchor} label={labels.cellMenu} onClose={onClose} groups={[[copyItem]]} />;
  }
  return (
    <PopupMenu
      anchor={anchor}
      label={labels.cellMenu}
      onClose={onClose}
      groups={[
        [{ label: labels.cut, icon: <Icon name="cut" />, hint: "Ctrl+X", onSelect: () => void cut() }, copyItem],
        [
          {
            label: labels.insertRow,
            icon: <Icon name="insertRow" />,
            hint: "Ctrl+Shift++",
            onSelect: () => session.editStructure("insert", "row"),
          },
          { label: labels.insertColumn, icon: <Icon name="insertColumn" />, onSelect: () => session.editStructure("insert", "column") },
          {
            label: labels.deleteRow,
            icon: <Icon name="deleteRow" />,
            hint: "Ctrl+-",
            onSelect: () => session.editStructure("delete", "row"),
          },
          { label: labels.deleteColumn, icon: <Icon name="deleteColumn" />, onSelect: () => session.editStructure("delete", "column") },
          { label: labels.clearValues, icon: <Icon name="clear" />, hint: "Delete", onSelect: () => session.clearValues() },
          { label: labels.clearFormat, icon: <Icon name="clearFormat" />, onSelect: () => session.clearFormat() },
        ],
        [
          { label: labels.sortAscending, icon: <Icon name="sortAscending" />, onSelect: () => session.sort("ascending") },
          { label: labels.sortDescending, icon: <Icon name="sortDescending" />, onSelect: () => session.sort("descending") },
          { label: labels.transpose, icon: <Icon name="transpose" />, onSelect: () => session.transpose() },
        ],
      ]}
    />
  );
}
