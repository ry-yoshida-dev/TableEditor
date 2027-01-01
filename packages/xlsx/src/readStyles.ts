import {
  type BorderLine,
  type CellBorder,
  type CellStyle,
  DEFAULT_CELL_STYLE,
  type HorizontalAlignment,
  isSameStyle,
  type VerticalAlignment,
} from "@table-editor/core";

import { readColor, type ThemeColors } from "./colors.js";
import { readNumberFormat } from "./formatCode.js";
import { findChild, listChildren, readFlag, readNumber, type XmlElement } from "./xml.js";

/** Styles of a file by the number cells refer to them with; null for the default style. */
export type StyleList = readonly (CellStyle | null)[];

const BORDER_LINES: Readonly<Partial<Record<string, BorderLine>>> = {
  thin: "thin",
  hair: "dotted",
  dotted: "dotted",
  dashed: "dashed",
  dashDot: "dashed",
  dashDotDot: "dashed",
  medium: "medium",
  mediumDashed: "dashed",
  mediumDashDot: "dashed",
  mediumDashDotDot: "dashed",
  slantDashDot: "dashed",
  thick: "thick",
  double: "double",
};
const HORIZONTAL_ALIGNMENTS: Readonly<Partial<Record<string, HorizontalAlignment>>> = {
  left: "left",
  center: "center",
  centerContinuous: "center",
  right: "right",
};
const VERTICAL_ALIGNMENTS: Readonly<Partial<Record<string, VerticalAlignment>>> = { top: "top", bottom: "bottom" };

/** Styles of a file. Its default font is taken for that of the editor. */
export function readStyles(styles: XmlElement | undefined, theme: ThemeColors): StyleList {
  const codes = new Map(
    listChildren(styles, "numFmts").map((format) => [readNumber(format, "numFmtId"), format.attributes["formatCode"]] as const),
  );
  const fonts = listChildren(styles, "fonts").map((font) => readFont(font, theme));
  const fills = listChildren(styles, "fills").map((fill) => readFill(fill, theme));
  const borders = listChildren(styles, "borders").map((border) => readBorders(border, theme));
  const [defaultFont] = fonts;
  return listChildren(styles, "cellXfs").map((format) => {
    const font = fonts[readNumber(format, "fontId") ?? 0];
    const formatId = readNumber(format, "numFmtId") ?? 0;
    const alignment = findChild(format, "alignment");
    const style: CellStyle = {
      ...DEFAULT_CELL_STYLE,
      ...font,
      fontFamily: font?.fontFamily === defaultFont?.fontFamily ? null : (font?.fontFamily ?? null),
      fontSize: font?.fontSize === defaultFont?.fontSize ? null : (font?.fontSize ?? null),
      ...borders[readNumber(format, "borderId") ?? 0],
      background: fills[readNumber(format, "fillId") ?? 0] ?? null,
      numberFormat: readNumberFormat(formatId, codes.get(formatId)),
      horizontalAlignment: HORIZONTAL_ALIGNMENTS[alignment?.attributes["horizontal"] ?? ""] ?? null,
      verticalAlignment: VERTICAL_ALIGNMENTS[alignment?.attributes["vertical"] ?? ""] ?? null,
      isWrapped: readFlag(alignment, "wrapText"),
    };
    return isSameStyle(style, DEFAULT_CELL_STYLE) ? null : style;
  });
}

/** Name of the font cells have by default, or null. */
export function readDefaultFont(styles: XmlElement | undefined): string | null {
  return findChild(listChildren(styles, "fonts")[0], "name")?.attributes["val"] ?? null;
}

function readFont(
  font: XmlElement,
  theme: ThemeColors,
): Pick<CellStyle, "fontFamily" | "fontSize" | "bold" | "italic" | "underline" | "strikethrough" | "color"> {
  const isOn = (name: string): boolean => {
    const element = findChild(font, name);
    return element !== undefined && !/^(?:0|false|none)$/.test(element.attributes["val"] ?? "");
  };
  const color = readColor(findChild(font, "color"), theme);
  return {
    fontFamily: findChild(font, "name")?.attributes["val"] ?? null,
    fontSize: readNumber(findChild(font, "sz"), "val"),
    bold: isOn("b"),
    italic: isOn("i"),
    underline: isOn("u"),
    strikethrough: isOn("strike"),
    color: color === "#000000" ? null : color,
  };
}

function readFill(fill: XmlElement, theme: ThemeColors): string | null {
  const pattern = findChild(fill, "patternFill");
  return pattern?.attributes["patternType"] === "solid" ? readColor(findChild(pattern, "fgColor"), theme) : null;
}

function readBorders(border: XmlElement, theme: ThemeColors): Pick<CellStyle, "borderTop" | "borderRight" | "borderBottom" | "borderLeft"> {
  const readSide = (...names: readonly string[]): CellBorder | null => {
    const side = border.children.find(({ name }) => names.includes(name));
    const line = BORDER_LINES[side?.attributes["style"] ?? ""];
    return line === undefined ? null : { line, color: readColor(findChild(side, "color"), theme) ?? "#000000" };
  };
  return {
    borderTop: readSide("top"),
    borderRight: readSide("right", "end"),
    borderBottom: readSide("bottom"),
    borderLeft: readSide("left", "start"),
  };
}
