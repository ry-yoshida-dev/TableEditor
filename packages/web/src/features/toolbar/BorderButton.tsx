import { ColorPalette, LinePicker, Popup, ToolButton, usePopup } from "@style-controls/web";
import type { BorderLine, BorderPlacement, CellBorder } from "@table-editor/core";
import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import type { IconName } from "@/components/iconShapes.js";
import { BORDER_LINES } from "@/domain/borderLines.js";

const PLACEMENTS: readonly { readonly placement: BorderPlacement; readonly icon: IconName; readonly shortcut?: string }[] = [
  { placement: "all", icon: "borderAll" },
  { placement: "outside", icon: "borderOutside", shortcut: "Ctrl+Shift+6" },
  { placement: "inside", icon: "borderInside" },
  { placement: "top", icon: "borderTop" },
  { placement: "bottom", icon: "borderBottom" },
  { placement: "left", icon: "borderLeft" },
  { placement: "right", icon: "borderRight" },
];

const LINES: readonly BorderLine[] = ["thin", "medium", "thick", "dashed", "dotted", "double"];
const DEFAULT_COLOR = "#000000";

/** Button opening the choice of lines around the selected cells. The popup stays open to draw several. */
export function BorderButton(): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const { anchor, toggle, close } = usePopup(focusGrid);
  const [border, setBorder] = useState<CellBorder>({ line: "thin", color: DEFAULT_COLOR });
  const selectColor = useCallback((color: string | null) => setBorder((current) => ({ ...current, color: color ?? DEFAULT_COLOR })), []);
  return (
    <>
      <ToolButton label={labels.borders} isOpen={anchor !== null} onClick={({ currentTarget }) => toggle(currentTarget)}>
        <Icon name="borderAll" />
      </ToolButton>
      {anchor !== null && (
        <Popup anchor={anchor} label={labels.borders} role="dialog" onClose={close}>
          <div className="te-borders">
            <div className="te-border-placements">
              {PLACEMENTS.map(({ placement, icon, shortcut }) => (
                <ToolButton
                  key={placement}
                  label={labels.borderPlacements[placement]}
                  {...(shortcut !== undefined && { shortcut })}
                  onClick={() => session.drawBorders(placement, border)}
                >
                  <Icon name={icon} />
                </ToolButton>
              ))}
              <ToolButton label={labels.noBorders} shortcut="Ctrl+Shift+-" onClick={() => session.drawBorders("all", null)}>
                <Icon name="borderNone" />
              </ToolButton>
            </div>
            <h3>{labels.borderLine}</h3>
            <LinePicker
              label={labels.borderLine}
              lines={LINES.map((line) => ({
                value: line,
                label: labels.borderLines[line],
                width: BORDER_LINES[line].width,
                pattern: BORDER_LINES[line].css,
              }))}
              value={border.line}
              color={border.color}
              onSelect={(line) => setBorder({ ...border, line })}
            />
            <h3>{labels.borderColor}</h3>
            <ColorPalette
              color={border.color === DEFAULT_COLOR ? null : border.color}
              defaultLabel={labels.automaticColor}
              otherLabel={labels.otherColor}
              onSelect={selectColor}
            />
          </div>
        </Popup>
      )}
    </>
  );
}
