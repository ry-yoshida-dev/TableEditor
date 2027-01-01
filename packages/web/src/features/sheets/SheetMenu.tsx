import { type PopupAnchor, PopupMenu } from "@style-controls/web";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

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
          { label: labels.newSheet, icon: <Icon name="plus" />, hint: "Shift+F11", onSelect: onAdd },
          { label: labels.renameSheet, icon: <Icon name="rename" />, onSelect: onRename },
          { label: labels.duplicateSheet, icon: <Icon name="copy" />, onSelect: () => session.duplicateSheet(id) },
        ],
        [
          { label: labels.moveLeft, icon: <Icon name="left" />, isDisabled: index === 0, onSelect: () => session.moveSheet(id, index - 1) },
          {
            label: labels.moveRight,
            icon: <Icon name="right" />,
            isDisabled: index === sheets.length - 1,
            onSelect: () => session.moveSheet(id, index + 1),
          },
        ],
        [
          {
            label: labels.deleteSheet,
            icon: <Icon name="trash" />,
            isDisabled: sheets.length === 1,
            onSelect: () => session.deleteSheet(id),
          },
        ],
      ]}
    />
  );
}
