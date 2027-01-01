import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";

import { MenuButton } from "./MenuButton.js";

/** Button opening the choice of rows and columns that stay in view. */
export function FreezeButton(): ReactElement {
  const { session, snapshot, labels } = useEditor();
  const { frozenRowCount, frozenColumnCount } = session.getActiveSheet();
  const { row, column } = snapshot.selection.anchor;
  const isFrozen = frozenRowCount > 0 || frozenColumnCount > 0;
  return (
    <MenuButton
      label={labels.freeze}
      icon="freeze"
      isPressed={isFrozen}
      groups={[
        [
          { label: labels.freezeFirstRow, icon: "freezeRow", onSelect: () => session.freeze(1, 0) },
          { label: labels.freezeFirstColumn, icon: "freezeColumn", onSelect: () => session.freeze(0, 1) },
          {
            label: labels.freezeBeforeCell,
            icon: "freeze",
            isDisabled: row === 0 && column === 0,
            onSelect: () => session.freeze(row, column),
          },
        ],
        [{ label: labels.unfreeze, icon: "close", isDisabled: !isFrozen, onSelect: () => session.freeze(0, 0) }],
      ]}
    />
  );
}
