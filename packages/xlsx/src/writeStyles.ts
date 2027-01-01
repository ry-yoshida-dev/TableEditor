import { type CellBorder, type CellStyle, DEFAULT_CELL_STYLE } from "@table-editor/core";

import { writeFormatCode } from "./formatCode.js";
import { escapeXml } from "./xml.js";

/** Styles used by the cells of a workbook, numbered as they are asked for. */
export interface StyleSheet {
  /** Number a cell refers to its style with. */
  readonly indexOf: (style: CellStyle | null) => number;
  /** XML of the styles asked for so far. */
  readonly toXml: () => string;
}

/** Font of cells without one. */
export const DEFAULT_FONT = { family: "Yu Gothic", size: 10 };
/** Excel keeps the numbers below for its own codes. */
const FIRST_CUSTOM_CODE = 164;

/** Entries of a list in the file, numbered by their XML. */
class EntryList {
  private readonly entries = new Map<string, number>();

  public constructor(reserved: readonly string[] = []) {
    reserved.forEach((entry) => this.indexOf(entry));
  }

  public indexOf(entry: string): number {
    const known = this.entries.get(entry) ?? this.entries.size;
    this.entries.set(entry, known);
    return known;
  }

  public toXml(name: string): string {
    return `<${name} count="${this.entries.size}">${[...this.entries.keys()].join("")}</${name}>`;
  }
}

/** Empty style sheet, whose first style is the default. */
export function createStyleSheet(): StyleSheet {
  const codes: string[] = [];
  const fonts = new EntryList();
  // Excel takes the first two fills for its own, whatever they are.
  const fills = new EntryList(['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>']);
  const borders = new EntryList();
  const formats = new EntryList();
  const known = new Map<CellStyle | null, number>();
  const numberOf = (code: string): number => {
    const index = codes.includes(code) ? codes.indexOf(code) : codes.push(code) - 1;
    return FIRST_CUSTOM_CODE + index;
  };
  const writeCodes = (): string => {
    const entries = codes.map((code, index) => `<numFmt numFmtId="${FIRST_CUSTOM_CODE + index}" formatCode="${escapeXml(code)}"/>`);
    return entries.length === 0 ? "" : `<numFmts count="${entries.length}">${entries.join("")}</numFmts>`;
  };
  const addStyle = (style: CellStyle): number => {
    const code = style.numberFormat === null ? null : writeFormatCode(style.numberFormat);
    const numbers = [
      `numFmtId="${code === null ? 0 : numberOf(code)}"`,
      `fontId="${fonts.indexOf(writeFont(style))}"`,
      `fillId="${style.background === null ? 0 : fills.indexOf(writeFill(style.background))}"`,
      `borderId="${borders.indexOf(writeBorders(style))}"`,
    ].join(" ");
    return formats.indexOf(
      `<xf ${numbers} xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${writeAlignment(style)}</xf>`,
    );
  };
  const indexOf = (style: CellStyle | null): number => {
    const index = known.get(style) ?? addStyle(style ?? DEFAULT_CELL_STYLE);
    known.set(style, index);
    return index;
  };
  indexOf(null);
  return {
    indexOf,
    toXml: () =>
      [
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
        writeCodes(),
        fonts.toXml("fonts"),
        fills.toXml("fills"),
        borders.toXml("borders"),
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"><alignment vertical="center"/></xf></cellStyleXfs>',
        formats.toXml("cellXfs"),
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>',
        "</styleSheet>",
      ].join(""),
  };
}

function writeFont({ fontFamily, fontSize, bold, italic, underline, strikethrough, color }: CellStyle): string {
  return [
    "<font>",
    bold ? "<b/>" : "",
    italic ? "<i/>" : "",
    strikethrough ? "<strike/>" : "",
    underline ? "<u/>" : "",
    `<sz val="${fontSize ?? DEFAULT_FONT.size}"/>`,
    writeColor("color", color ?? "#000000"),
    `<name val="${escapeXml(fontFamily ?? DEFAULT_FONT.family)}"/>`,
    "</font>",
  ].join("");
}

function writeFill(color: string): string {
  return `<fill><patternFill patternType="solid">${writeColor("fgColor", color)}<bgColor indexed="64"/></patternFill></fill>`;
}

function writeBorders({ borderTop, borderRight, borderBottom, borderLeft }: CellStyle): string {
  const writeSide = (name: string, border: CellBorder | null): string =>
    border === null ? `<${name}/>` : `<${name} style="${border.line}">${writeColor("color", border.color)}</${name}>`;
  return `<border>${writeSide("left", borderLeft)}${writeSide("right", borderRight)}${writeSide("top", borderTop)}${writeSide("bottom", borderBottom)}<diagonal/></border>`;
}

function writeAlignment({ horizontalAlignment, verticalAlignment, isWrapped }: CellStyle): string {
  const horizontal = horizontalAlignment === null ? "" : ` horizontal="${horizontalAlignment}"`;
  const vertical = verticalAlignment === null || verticalAlignment === "middle" ? "center" : verticalAlignment;
  return `<alignment${horizontal} vertical="${vertical}"${isWrapped ? ' wrapText="1"' : ""}/>`;
}

function writeColor(name: string, color: string): string {
  return `<${name} rgb="FF${escapeXml(color.slice(1).toUpperCase())}"/>`;
}
