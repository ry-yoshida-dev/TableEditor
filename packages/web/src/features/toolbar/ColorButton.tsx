import { ColorButton as StyleColorButton } from "@style-controls/web";
import { type ReactElement, useCallback } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

export interface ColorButtonProps {
  /** Which color of the cells it sets. */
  readonly property: "color" | "background";
  /** Color of the active cell, or null for the default. */
  readonly color: string | null;
}

/** Button showing a color of the active cell and opening the palette. */
export function ColorButton({ property, color }: ColorButtonProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const select = useCallback((chosen: string | null) => session.format({ [property]: chosen }), [session, property]);
  const isText = property === "color";
  return (
    <StyleColorButton
      label={isText ? labels.textColor : labels.background}
      icon={isText ? <span className="te-letter te-letter-color">A</span> : <Icon name="background" />}
      color={color}
      defaultColor={isText ? "var(--te-text)" : "var(--te-surface)"}
      defaultLabel={isText ? labels.automaticColor : labels.noBackground}
      otherLabel={labels.otherColor}
      onSelect={select}
      onClose={focusGrid}
    />
  );
}
