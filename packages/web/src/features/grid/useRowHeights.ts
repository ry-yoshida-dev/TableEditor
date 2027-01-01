import type { Sheet } from "@table-editor/core";
import { type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";

import { DEFAULT_ROW_HEIGHT, measureRowHeights } from "@/domain/rowHeights.js";

import { measureWrappedHeights } from "./measureWrappedHeights.js";
import { toSizeMap } from "./SizePreview.js";

const NO_HEIGHTS: ReadonlyMap<number, number> = new Map();

/** Heights of the rows that differ from the default: those given, or else what the fonts and wrapped texts need. */
export function useRowHeights(sheet: Sheet, hostRef: RefObject<HTMLElement | null>): ReadonlyMap<number, number> {
  const cacheRef = useRef(new Map<string, number>());
  const [wrapped, setWrapped] = useState(NO_HEIGHTS);
  const [fontsVersion, setFontsVersion] = useState(0);

  // Text takes another width once the font it is in has loaded.
  useLayoutEffect(() => {
    const measureAgain = (): void => {
      cacheRef.current.clear();
      setFontsVersion((version) => version + 1);
    };
    document.fonts.addEventListener("loadingdone", measureAgain);
    return () => document.fonts.removeEventListener("loadingdone", measureAgain);
  }, []);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (host !== null) {
      const heights = measureWrappedHeights(sheet, host, cacheRef.current);
      setWrapped(heights.size === 0 ? NO_HEIGHTS : heights);
    }
  }, [sheet, hostRef, fontsVersion]);

  return useMemo(() => {
    const heights = new Map(measureRowHeights(sheet.styles, sheet.merges));
    for (const [row, height] of wrapped) {
      heights.set(row, Math.max(heights.get(row) ?? DEFAULT_ROW_HEIGHT, height));
    }
    return new Map([...heights, ...toSizeMap(sheet.rowHeights)]);
  }, [sheet.styles, sheet.merges, sheet.rowHeights, wrapped]);
}
