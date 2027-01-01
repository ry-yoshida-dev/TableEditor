import { type ReactElement, useCallback, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";
import { DEFAULT_FONT_SIZE } from "@/domain/cellDefaults.js";
import { parseFontSize } from "@/domain/parseFontSize.js";

export interface FontSizeFieldProps {
  /** Size of the active cell in points, or null for the default. */
  readonly size: number | null;
}

const SIZES: readonly number[] = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];

/** Font size, entered or chosen from a list. */
export function FontSizeField({ size }: FontSizeFieldProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const fieldRef = useRef<HTMLSpanElement>(null);
  const [entered, setEntered] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const shown = size ?? DEFAULT_FONT_SIZE;
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const apply = (chosen: number): void => session.format({ fontSize: chosen === DEFAULT_FONT_SIZE ? null : chosen });
  const applyEntered = (text: string): void => {
    const parsed = parseFontSize(text);
    if (parsed === null) {
      session.notify({ kind: "fontSizeRefused" });
    } else {
      apply(parsed);
    }
  };
  return (
    <span ref={fieldRef} className="te-font-size">
      <input
        inputMode="decimal"
        aria-label={labels.fontSize}
        title={labels.fontSize}
        autoComplete="off"
        value={entered ?? String(shown)}
        onPointerDown={(event) => {
          // A press would otherwise put the caret where it is and undo the selection made on focus.
          if (document.activeElement !== event.currentTarget) {
            event.preventDefault();
            event.currentTarget.focus();
          }
        }}
        onFocus={({ currentTarget }) => currentTarget.select()}
        onBlur={() => setEntered(null)}
        onChange={({ currentTarget }) => setEntered(currentTarget.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) {
            return;
          }
          if (event.key === "Enter") {
            applyEntered(event.currentTarget.value);
          }
          if (event.key === "Enter" || event.key === "Escape") {
            // The cell taking the focus would otherwise get the line break.
            event.preventDefault();
            focusGrid();
          }
        }}
      />
      <button
        type="button"
        aria-label={labels.fontSizes}
        title={labels.fontSizes}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={() => setAnchor(anchor === null && fieldRef.current !== null ? anchorTo(fieldRef.current) : null)}
      >
        <Icon name="chevronDown" />
      </button>
      {anchor !== null && (
        <Popup anchor={anchor} label={labels.fontSizes} role="dialog" onClose={close}>
          {SIZES.map((choice) => (
            <button
              key={choice}
              type="button"
              aria-pressed={choice === shown}
              onClick={() => {
                apply(choice);
                close();
              }}
            >
              {choice}
            </button>
          ))}
        </Popup>
      )}
    </span>
  );
}
