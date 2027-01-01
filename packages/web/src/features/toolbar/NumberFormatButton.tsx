import { formatValue, getCell, type NumberFormat } from "@table-editor/core";
import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { listNumberFormats } from "@/domain/numberFormatChoices.js";

export interface NumberFormatButtonProps {
  /** Format of the active cell. */
  readonly format: NumberFormat | null;
}

/** Value written in each format when the active cell has no number. */
const EXAMPLE = 1234.5;

/** Button showing how the active cell writes numbers and opening the list of formats. */
export function NumberFormatButton({ format }: NumberFormatButtonProps): ReactElement {
  const { session, snapshot, labels, focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const { row, column } = snapshot.selection.anchor;
  const active = getCell(session.getActiveSheet().table, row, column);
  const value = typeof active === "number" ? active : EXAMPLE;
  return (
    <>
      <button
        type="button"
        className="te-font-button te-number-button"
        aria-label={labels.numberFormat}
        title={labels.numberFormat}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
        <span>{labels.numberFormats[format?.kind ?? "general"]}</span>
        <Icon name="chevronDown" />
      </button>
      {anchor !== null && (
        <Popup anchor={anchor} label={labels.numberFormat} role="dialog" onClose={close}>
          {listNumberFormats(value).map((choice) => (
            <button
              key={`${choice.kind}${formatValue(1, choice.format)}`}
              type="button"
              className="te-number-choice"
              aria-pressed={choice.kind === (format?.kind ?? "general") && symbolOf(choice.format) === symbolOf(format)}
              onClick={() => {
                session.format({ numberFormat: choice.format });
                close();
              }}
            >
              {labels.numberFormats[choice.kind]}
              <span>{formatValue(value, choice.format)}</span>
            </button>
          ))}
        </Popup>
      )}
    </>
  );
}

function symbolOf(format: NumberFormat | null): string {
  return format?.kind === "currency" ? format.symbol : "";
}
