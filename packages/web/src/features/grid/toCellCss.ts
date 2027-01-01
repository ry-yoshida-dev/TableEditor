import type { CellStyle, VerticalAlignment } from "@table-editor/core";
import type { CSSProperties } from "react";

// "safe" shows the start of a text that is too long for its cell.
const VERTICAL_ALIGNMENTS: Readonly<Record<VerticalAlignment, string>> = { top: "start", middle: "safe center", bottom: "safe end" };

const known = new WeakMap<CellStyle, CSSProperties>();

/** CSS of a cell style; cells sharing a style share it. */
export function toCellCss(style: CellStyle | null): CSSProperties | undefined {
  if (style === null) {
    return undefined;
  }
  const css = known.get(style) ?? createCellCss(style);
  known.set(style, css);
  return css;
}

function createCellCss(style: CellStyle): CSSProperties {
  const lines = [style.underline ? "underline" : "", style.strikethrough ? "line-through" : ""].filter((line) => line !== "");
  return {
    ...(style.fontFamily !== null && { fontFamily: `${JSON.stringify(style.fontFamily)}, var(--te-font)` }),
    ...(style.fontSize !== null && { fontSize: `${style.fontSize}pt` }),
    ...(style.bold && { fontWeight: 700 }),
    ...(style.italic && { fontStyle: "italic" }),
    ...(lines.length > 0 && { textDecoration: lines.join(" ") }),
    ...(style.color !== null && { color: style.color }),
    ...(style.background !== null && { backgroundColor: style.background }),
    ...(style.horizontalAlignment !== null && { textAlign: style.horizontalAlignment }),
    ...(style.verticalAlignment !== null && { alignContent: VERTICAL_ALIGNMENTS[style.verticalAlignment] }),
    ...(style.isWrapped && { whiteSpace: "pre-wrap", overflowWrap: "anywhere" }),
  };
}
