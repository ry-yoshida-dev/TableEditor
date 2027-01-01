import { type ReactElement, useCallback, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { FontsHandle } from "@/behaviors/useFonts.js";
import { Icon } from "@/components/Icon.js";
import { Popup } from "@/components/Popup.js";
import { anchorTo, type PopupAnchor } from "@/components/PopupAnchor.js";

import { FontList } from "./FontList.js";

export interface FontButtonProps {
  readonly fonts: FontsHandle;
  /** Family of the active cell, or null for the default. */
  readonly family: string | null;
}

/** Button showing the font of the active cell and opening the list of fonts. */
export function FontButton({ fonts, family }: FontButtonProps): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const [anchor, setAnchor] = useState<PopupAnchor | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    focusGrid();
  }, [focusGrid]);
  const addFont = (file: File): void => {
    close();
    fonts.addFont(file).then(
      (font) => {
        session.format({ fontFamily: font.family });
        session.notify({ kind: "fontAdded", name: font.label ?? font.family });
      },
      () => session.notify({ kind: "fontRefused", name: file.name }),
    );
  };
  return (
    <>
      <button
        type="button"
        className="te-font-button"
        aria-label={labels.font}
        title={labels.font}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={({ currentTarget }) => setAnchor(anchor === null ? anchorTo(currentTarget) : null)}
      >
        <span style={family === null ? undefined : { fontFamily: JSON.stringify(family) }}>
          {family === null ? labels.defaultFont : (fonts.fonts.find((font) => font.family === family)?.label ?? family)}
        </span>
        <Icon name="chevronDown" />
      </button>
      {anchor !== null && (
        <Popup anchor={anchor} label={labels.font} role="dialog" onClose={close}>
          <FontList
            fonts={fonts.fonts}
            family={family}
            onSelect={(chosen) => {
              session.format({ fontFamily: chosen });
              close();
            }}
            onAddFile={addFont}
          />
        </Popup>
      )}
    </>
  );
}
