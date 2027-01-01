import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { ToolButton } from "@/components/ToolButton.js";

import { ColorPalette } from "./ColorPalette.js";

export interface ColorButtonProps {
  /** Which color of the cells it sets. */
  readonly property: "color" | "background";
  /** Color of the active cell, or null for the default. */
  readonly color: string | null;
}

/** Button showing a color of the active cell and opening the palette. */
export function ColorButton({ property, color }: ColorButtonProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const select = useCallback(
    (chosen: string | null) => {
      session.format({ [property]: chosen });
      close();
    },
    [session, property, close],
  );
  const isText = property === "color";
  const label = isText ? labels.textColor : labels.background;
  return (
    <>
      <ToolButton
        label={label}
        isOpen={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
        {isText ? <span className="te-letter te-letter-color">A</span> : <Icon name="background" />}
        <span className={`te-color-mark te-color-mark-${property}`} style={color === null ? undefined : { background: color }} />
      </ToolButton>
      {anchor !== null && (
        <Popup anchor={anchor} label={label} role="dialog" onClose={close}>
          <ColorPalette color={color} defaultLabel={isText ? labels.automaticColor : labels.noBackground} onSelect={select} />
        </Popup>
      )}
    </>
  );
}
