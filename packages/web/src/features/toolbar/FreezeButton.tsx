import { MenuButton } from "@style-controls/web";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

/** Button opening the choice of rows and columns that stay in view. */
export function FreezeButton(): ReactElement {
  const { session, snapshot, labels, focusGrid } = useEditor();
  const { frozenRowCount, frozenColumnCount } = session.getActiveSheet();
  const { row, column } = snapshot.selection.anchor;
  const isFrozen = frozenRowCount > 0 || frozenColumnCount > 0;
  return (
    <MenuButton
      label={labels.freeze}
      icon={<Icon name="freeze" />}
      isPressed={isFrozen}
      groups={[
        [
          { label: labels.freezeFirstRow, icon: <Icon name="freezeRow" />, onSelect: () => session.freeze(1, 0) },
          { label: labels.freezeFirstColumn, icon: <Icon name="freezeColumn" />, onSelect: () => session.freeze(0, 1) },
          {
            label: labels.freezeBeforeCell,
            icon: <Icon name="freeze" />,
            isDisabled: row === 0 && column === 0,
            onSelect: () => session.freeze(row, column),
          },
        ],
        [{ label: labels.unfreeze, icon: <Icon name="close" />, isDisabled: !isFrozen, onSelect: () => session.freeze(0, 0) }],
      ]}
      onClose={focusGrid}
    />
  );
}
