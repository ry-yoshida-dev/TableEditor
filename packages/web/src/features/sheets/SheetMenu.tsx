import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { PopupAnchor } from "@/components/PopupAnchor.js";
import { PopupMenu } from "@/components/PopupMenu.js";

export interface SheetMenuProps {
  readonly anchor: PopupAnchor;
  /** Sheet the commands are for. */
  readonly id: string;
  readonly onAdd: () => void;
  readonly onRename: () => void;
  readonly onClose: () => void;
}

/** Commands for a sheet. */
export function SheetMenu({ anchor, id, onAdd, onRename, onClose }: SheetMenuProps): ReactElement {
  const { session, snapshot, labels } = useEditor();
  const { sheets } = snapshot.workbook;
  const index = sheets.findIndex((sheet) => sheet.id === id);
  return (
    <PopupMenu
      anchor={anchor}
      label={labels.sheets}
      onClose={onClose}
      groups={[
        [
          { label: labels.newSheet, icon: "plus", hint: "Shift+F11", onSelect: onAdd },
          { label: labels.renameSheet, icon: "rename", onSelect: onRename },
          { label: labels.duplicateSheet, icon: "copy", onSelect: () => session.duplicateSheet(id) },
        ],
        [
          { label: labels.moveLeft, icon: "left", isDisabled: index === 0, onSelect: () => session.moveSheet(id, index - 1) },
          {
            label: labels.moveRight,
            icon: "right",
            isDisabled: index === sheets.length - 1,
            onSelect: () => session.moveSheet(id, index + 1),
          },
        ],
        [{ label: labels.deleteSheet, icon: "trash", isDisabled: sheets.length === 1, onSelect: () => session.deleteSheet(id) }],
      ]}
    />
  );
}
