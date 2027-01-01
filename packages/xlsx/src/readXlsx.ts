import type { SheetContent } from "@table-editor/core";

import { readTheme } from "./colors.js";
import { openPackage } from "./packageParts.js";
import { readSheet, readText, type SharedContent } from "./readSheet.js";
import { readDefaultFont, readStyles } from "./readStyles.js";
import { measureDigit } from "./units.js";
import { XlsxFormatError } from "./XlsxFormatError.js";
import { findChild, listChildren, readFlag } from "./xml.js";

/** Content of a workbook file. */
export interface XlsxContent {
  /** At least one sheet, hidden ones included. */
  readonly sheets: readonly SheetContent[];
  /** Number of cells whose formula was replaced by its last result. */
  readonly formulaCount: number;
}

/** Days from the start of the calendar some files of old Macs use to that from 1900. */
const MAC_CALENDAR_OFFSET = 1462;

/**
 * Read the sheets of an `.xlsx` file.
 *
 * @throws {XlsxFormatError} If it is not one.
 */
export function readXlsx(bytes: Uint8Array): XlsxContent {
  const { readPart, listLinks } = openPackage(bytes);
  const workbookPath = listLinks("").find(({ kind }) => kind === "officeDocument")?.path ?? "xl/workbook.xml";
  const workbook = readPart(workbookPath);
  if (workbook?.name !== "workbook") {
    throw new XlsxFormatError("it has no workbook");
  }
  const links = listLinks(workbookPath);
  const readLinked = (kind: string): ReturnType<typeof readPart> => {
    const path = links.find((link) => link.kind === kind)?.path;
    return path === undefined ? undefined : readPart(path);
  };
  const styles = readLinked("styles");
  const shared: SharedContent = {
    strings: (readLinked("sharedStrings")?.children ?? []).map(readText),
    styles: readStyles(styles, readTheme(readLinked("theme"))),
    dateOffset: readFlag(findChild(workbook, "workbookPr"), "date1904") ? MAC_CALENDAR_OFFSET : 0,
    digitWidth: measureDigit(readDefaultFont(styles)),
  };
  const sheets = listChildren(workbook, "sheets").flatMap(({ attributes }) => {
    // The prefix of the attribute is up to the file.
    const id = Object.entries(attributes).find(([name]) => name.endsWith(":id"))?.[1];
    const link = links.find((one) => one.id === id && one.kind === "worksheet");
    const part = link === undefined ? undefined : readPart(link.path);
    return part === undefined ? [] : [readSheet(attributes["name"] ?? "", part, shared)];
  });
  if (sheets.length === 0) {
    throw new XlsxFormatError("it has no worksheet");
  }
  return {
    sheets: sheets.map(({ content }) => content),
    formulaCount: sheets.reduce((count, sheet) => count + sheet.formulaCount, 0),
  };
}
