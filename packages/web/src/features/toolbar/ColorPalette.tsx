import { type ReactElement, useEffect, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { COLOR_PALETTE } from "@/domain/colorPalette.js";

export interface ColorPaletteProps {
  readonly color: string | null;
  /** Name of having no color. */
  readonly defaultLabel: string;
  /** Called with `#rrggbb`, or null for no color. */
  readonly onSelect: (color: string | null) => void;
}

/** Colors to choose from, and the color picker of the browser. */
export function ColorPalette({ color, defaultLabel, onSelect }: ColorPaletteProps): ReactElement {
  const { labels } = useEditor();
  const pickerRef = useRef<HTMLInputElement>(null);

  // React's onChange also reports every color passed while the picker is open.
  useEffect(() => {
    const picker = pickerRef.current;
    const pick = (): void => {
      if (picker !== null) {
        onSelect(picker.value);
      }
    };
    picker?.addEventListener("change", pick);
    return () => picker?.removeEventListener("change", pick);
  }, [onSelect]);

  return (
    <>
      <button type="button" aria-pressed={color === null} onClick={() => onSelect(null)}>
        {defaultLabel}
      </button>
      <div className="te-palette">
        {COLOR_PALETTE.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-label={choice}
            title={choice}
            aria-pressed={choice === color}
            style={{ background: choice }}
            onClick={() => onSelect(choice)}
          />
        ))}
      </div>
      <label className="te-other-color">
        {labels.otherColor}
        <input ref={pickerRef} type="color" defaultValue={color ?? "#1f77b4"} />
      </label>
    </>
  );
}
