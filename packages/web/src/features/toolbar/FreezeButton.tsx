import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { PopupMenu } from "@/components/PopupMenu.js";
import { ToolButton } from "@/components/ToolButton.js";

/** Button opening the choice of rows and columns that stay in view. */
export function FreezeButton(): ReactElement {
  const { session, snapshot, labels, focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const { frozenRowCount, frozenColumnCount } = session.getActiveSheet();
  const { row, column } = snapshot.selection.anchor;
  const isFrozen = frozenRowCount > 0 || frozenColumnCount > 0;
  return (
    <>
      <ToolButton
        label={labels.freeze}
        isPressed={isFrozen}
        isOpen={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
        <Icon name="freeze" />
      </ToolButton>
      {anchor !== null && (
        <PopupMenu
          anchor={anchor}
          label={labels.freeze}
          onClose={close}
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
      )}
    </>
  );
}
