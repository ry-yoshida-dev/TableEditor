import { ColorTool, FillColorIcon, TextColorIcon } from "@color-picker/web";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";

export interface CellColorToolProps {
  /** Which color of the cells it sets. */
  readonly property: "color" | "background";
}

/** Tool giving the selected cells the color chosen last, or another. */
export function CellColorTool({ property }: CellColorToolProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const select = (color: string | null): void => {
    session.format({ [property]: color });
    focusGrid();
  };
  return property === "color" ? (
    <ColorTool
      label={labels.textColor}
      icon={<TextColorIcon />}
      initialColor="#d62728"
      none={{ label: labels.automaticColor, look: "automatic" }}
      onSelect={select}
      onClose={focusGrid}
    />
  ) : (
    <ColorTool
      label={labels.background}
      icon={<FillColorIcon />}
      initialColor="#fcf2cc"
      none={{ label: labels.noBackground, look: "empty" }}
      onSelect={select}
      onClose={focusGrid}
    />
  );
}
