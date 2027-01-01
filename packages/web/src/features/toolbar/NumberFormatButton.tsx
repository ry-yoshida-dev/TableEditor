import { formatValue, getCell, type NumberFormat } from "@table-editor/core";
import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { getNumberFormatKind, listNumberFormats } from "@/domain/numberFormatChoices.js";

export interface NumberFormatButtonProps {
  /** Format of the active cell. */
  readonly format: NumberFormat | null;
}

/** Value written in each format when the active cell has no number. */
const EXAMPLE = 1234.5;
/** 2026-01-05 9:30. */
const EXAMPLE_DATE = 46_027.396;

/** Button showing how the active cell writes numbers and opening the list of formats. */
export function NumberFormatButton({ format }: NumberFormatButtonProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const { row, column } = session.getActiveCell();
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
        <span>{labels.numberFormats[getNumberFormatKind(format)]}</span>
        <Icon name="chevronDown" />
      </button>
      {anchor !== null && (
        <Popup anchor={anchor} label={labels.numberFormat} role="dialog" onClose={close}>
          {listNumberFormats(value).map((choice) => (
            <button
              key={`${choice.kind}${formatValue(1, choice.format)}`}
              type="button"
              className="te-number-choice"
              aria-pressed={choice.kind === getNumberFormatKind(format) && variantOf(choice.format) === variantOf(format)}
              onClick={() => {
                session.format({ numberFormat: choice.format });
                close();
              }}
            >
              {labels.numberFormats[choice.kind]}
              <span>{formatValue(typeof active !== "number" && choice.format?.kind === "date" ? EXAMPLE_DATE : value, choice.format)}</span>
            </button>
          ))}
        </Popup>
      )}
    </>
  );
}

/** What tells formats of one kind apart. */
function variantOf(format: NumberFormat | null): string {
  switch (format?.kind) {
    case "currency":
      return format.symbol;
    case "date":
      return format.pattern;
    default:
      return "";
  }
}
