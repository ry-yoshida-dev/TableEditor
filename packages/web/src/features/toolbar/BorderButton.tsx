import type { BorderLine, BorderPlacement, CellBorder } from "@table-editor/core";
import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import type { IconName } from "@/components/iconShapes.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { ToolButton } from "@/components/ToolButton.js";
import { BORDER_LINES } from "@/domain/borderLines.js";

import { ColorPalette } from "./ColorPalette.js";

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
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const [border, setBorder] = useState<CellBorder>({ line: "thin", color: DEFAULT_COLOR });
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const selectColor = useCallback((color: string | null) => setBorder((current) => ({ ...current, color: color ?? DEFAULT_COLOR })), []);
  return (
    <>
      <ToolButton
        label={labels.borders}
        isOpen={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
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
            <div className="te-border-lines">
              {LINES.map((line) => (
                <button
                  key={line}
                  type="button"
                  aria-label={labels.borderLines[line]}
                  title={labels.borderLines[line]}
                  aria-pressed={line === border.line}
                  onClick={() => setBorder({ ...border, line })}
                >
                  <span style={{ borderTop: `${BORDER_LINES[line].width}px ${BORDER_LINES[line].css} ${border.color}` }} />
                </button>
              ))}
            </div>
            <h3>{labels.borderColor}</h3>
            <ColorPalette
              color={border.color === DEFAULT_COLOR ? null : border.color}
              defaultLabel={labels.automaticColor}
              onSelect={selectColor}
            />
          </div>
        </Popup>
      )}
    </>
  );
}
