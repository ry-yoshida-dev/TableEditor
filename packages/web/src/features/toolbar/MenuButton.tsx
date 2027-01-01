import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import type { IconName } from "@/components/iconShapes.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { type MenuItem, PopupMenu } from "@/components/PopupMenu.js";
import { ToolButton } from "@/components/ToolButton.js";

export interface MenuButtonProps {
  readonly label: string;
  readonly icon: IconName;
  /** Given for a button that also shows whether something is on. */
  readonly isPressed?: boolean;
  /** Entries in groups, which a line separates. */
  readonly groups: readonly (readonly MenuItem[])[];
}

/** Toolbar button opening a menu, which gives the keyboard back to the grid. */
export function MenuButton({ label, icon, isPressed, groups }: MenuButtonProps): ReactElement {
  const { focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  return (
    <>
      <ToolButton
        label={label}
        {...(isPressed !== undefined && { isPressed })}
        isOpen={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
        <Icon name={icon} />
      </ToolButton>
      {anchor !== null && <PopupMenu anchor={anchor} label={label} groups={groups} onClose={close} />}
    </>
  );
}
