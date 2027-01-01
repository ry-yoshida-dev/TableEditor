import type { HorizontalAlignment, StyleToggle } from "@table-editor/core";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { FontsHandle } from "@/behaviors/useFonts.js";
import { Icon } from "@/components/Icon.js";
import type { IconName } from "@/components/iconShapes.js";
import { Toolbar } from "@/components/Toolbar.js";
import { ToolButton } from "@/components/ToolButton.js";

import { ColorButton } from "./ColorButton.js";
import { FontButton } from "./FontButton.js";
import { FontSizeField } from "./FontSizeField.js";

export interface FormatToolbarProps {
  readonly fonts: FontsHandle;
}

const TOGGLES: readonly { readonly property: StyleToggle; readonly shortcut: string; readonly letter: string }[] = [
  { property: "bold", shortcut: "Ctrl+B", letter: "B" },
  { property: "italic", shortcut: "Ctrl+I", letter: "I" },
  { property: "underline", shortcut: "Ctrl+U", letter: "U" },
  { property: "strikethrough", shortcut: "Ctrl+5", letter: "S" },
];

const ALIGNMENTS: readonly { readonly alignment: HorizontalAlignment; readonly icon: IconName }[] = [
  { alignment: "left", icon: "alignLeft" },
  { alignment: "center", icon: "alignCenter" },
  { alignment: "right", icon: "alignRight" },
];

/** Font, colors and alignment of the selected cells. It shows those of the active cell. */
export function FormatToolbar({ fonts }: FormatToolbarProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const style = session.getActiveStyle();
  return (
    <Toolbar label={labels.formatTools}>
      <FontButton fonts={fonts} family={style.fontFamily} />
      <FontSizeField size={style.fontSize} />
      <span className="te-separator" />
      {TOGGLES.map(({ property, shortcut, letter }) => (
        <ToolButton
          key={property}
          label={labels[property]}
          shortcut={shortcut}
          isPressed={style[property]}
          onClick={() => {
            session.toggleStyle(property);
            focusGrid();
          }}
        >
          <span className={`te-letter te-letter-${property}`}>{letter}</span>
        </ToolButton>
      ))}
      <span className="te-separator" />
      <ColorButton property="color" color={style.color} />
      <ColorButton property="background" color={style.background} />
      <span className="te-separator" />
      {ALIGNMENTS.map(({ alignment, icon }) => (
        <ToolButton
          key={alignment}
          label={labels.alignments[alignment]}
          isPressed={style.horizontalAlignment === alignment}
          onClick={() => {
            session.format({ horizontalAlignment: style.horizontalAlignment === alignment ? null : alignment });
            focusGrid();
          }}
        >
          <Icon name={icon} />
        </ToolButton>
      ))}
      <span className="te-separator" />
      <ToolButton
        label={labels.clearFormat}
        onClick={() => {
          session.clearFormat();
          focusGrid();
        }}
      >
        <Icon name="clearFormat" />
      </ToolButton>
    </Toolbar>
  );
}
