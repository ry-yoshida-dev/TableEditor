import { useState } from "react";

import type { FontChoice } from "@/domain/FontChoice.js";

import { findInstalledFonts } from "./installedFonts.js";

/** Registers a font file with the page and gives back the font to offer. Rejects when the file is not a font. */
export type AddFont = (file: File) => Promise<FontChoice>;

export interface FontsHandle {
  readonly fonts: readonly FontChoice[];
  readonly addFont: AddFont;
}

/**
 * Fonts to offer: those of the application, or else the well-known ones this computer has.
 *
 * Without `onAddFont`, an added font lasts until the page is closed.
 */
export function useFonts(fonts: readonly FontChoice[] | undefined, onAddFont: AddFont | undefined): FontsHandle {
  const [installed] = useState(() => (fonts === undefined ? findInstalledFonts() : []));
  const [added, setAdded] = useState<readonly FontChoice[]>([]);
  const addFont: AddFont = async (file) => {
    const font: FontChoice = { family: file.name.replace(/\.[^.]+$/, ""), group: "added" };
    document.fonts.add(await new FontFace(JSON.stringify(font.family), await file.arrayBuffer()).load());
    setAdded((current) => [...current.filter((other) => other.family !== font.family), font]);
    return font;
  };
  return { fonts: [...added, ...(fonts ?? installed)], addFont: onAddFont ?? addFont };
}
