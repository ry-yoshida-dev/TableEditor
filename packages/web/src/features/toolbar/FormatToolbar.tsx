import type { HorizontalAlignment, StyleToggle, VerticalAlignment } from "@table-editor/core";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { FontsHandle } from "@/behaviors/useFonts.js";
import { Icon } from "@/components/Icon.js";
import type { IconName } from "@/components/iconShapes.js";
import { Toolbar } from "@/components/Toolbar.js";
import { ToolButton } from "@/components/ToolButton.js";

import { BorderButton } from "./BorderButton.js";
import { ColorButton } from "./ColorButton.js";
import { FontButton } from "./FontButton.js";
import { FontSizeField } from "./FontSizeField.js";
import { MergeButton } from "./MergeButton.js";
import { NumberFormatButton } from "./NumberFormatButton.js";

export interface FormatToolbarProps {
  readonly fonts: FontsHandle;
}

const TOGGLES: readonly { readonly property: Exclude<StyleToggle, "isWrapped">; readonly shortcut: string; readonly letter: string }[] = [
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

const VERTICAL_ALIGNMENTS: readonly { readonly alignment: VerticalAlignment; readonly icon: IconName }[] = [
  { alignment: "top", icon: "alignTop" },
  { alignment: "middle", icon: "alignMiddle" },
  { alignment: "bottom", icon: "alignBottom" },
];

/** Font, colors, lines, alignment and number format of the selected cells. It shows those of the active cell. */
export function FormatToolbar({ fonts }: FormatToolbarProps): ReactElement {
  const { session, snapshot, labels, focusGrid } = useEditor();
  const style = session.getActiveStyle();
  const run = (command: () => void) => (): void => {
    command();
    focusGrid();
  };
  return (
    <Toolbar label={labels.formatTools}>
      <ToolButton
        label={labels.paintFormat}
        isPressed={snapshot.isPainting}
        onClick={run(() => (snapshot.isPainting ? session.cancelPainting() : session.startPainting()))}
      >
        <Icon name="paint" />
      </ToolButton>
      <FontButton fonts={fonts} family={style.fontFamily} />
      <FontSizeField size={style.fontSize} />
      <span className="te-separator" />
      {TOGGLES.map(({ property, shortcut, letter }) => (
        <ToolButton
          key={property}
          label={labels[property]}
          shortcut={shortcut}
          isPressed={style[property]}
          onClick={run(() => session.toggleStyle(property))}
        >
          <span className={`te-letter te-letter-${property}`}>{letter}</span>
        </ToolButton>
      ))}
      <span className="te-separator" />
      <ColorButton property="color" color={style.color} />
      <ColorButton property="background" color={style.background} />
      <BorderButton />
      <span className="te-separator" />
      {ALIGNMENTS.map(({ alignment, icon }) => (
        <ToolButton
          key={alignment}
          label={labels.alignments[alignment]}
          isPressed={style.horizontalAlignment === alignment}
          onClick={run(() => session.format({ horizontalAlignment: style.horizontalAlignment === alignment ? null : alignment }))}
        >
          <Icon name={icon} />
        </ToolButton>
      ))}
      <span className="te-separator" />
      {VERTICAL_ALIGNMENTS.map(({ alignment, icon }) => (
        <ToolButton
          key={alignment}
          label={labels.verticalAlignments[alignment]}
          isPressed={(style.verticalAlignment ?? "middle") === alignment}
          onClick={run(() => session.format({ verticalAlignment: alignment === "middle" ? null : alignment }))}
        >
          <Icon name={icon} />
        </ToolButton>
      ))}
      <ToolButton label={labels.isWrapped} isPressed={style.isWrapped} onClick={run(() => session.toggleStyle("isWrapped"))}>
        <Icon name="wrap" />
      </ToolButton>
      <MergeButton />
      <span className="te-separator" />
      <NumberFormatButton format={style.numberFormat} />
      <ToolButton label={labels.fewerDecimals} onClick={run(() => session.changeDecimals(-1))}>
        <Icon name="fewerDecimals" />
      </ToolButton>
      <ToolButton label={labels.moreDecimals} onClick={run(() => session.changeDecimals(1))}>
        <Icon name="moreDecimals" />
      </ToolButton>
      <span className="te-separator" />
      <ToolButton label={labels.clearFormat} onClick={run(() => session.clearFormat())}>
        <Icon name="clearFormat" />
      </ToolButton>
    </Toolbar>
  );
}
