import type { Workbook } from "@table-editor/core";
import { strToU8, zipSync } from "fflate";

import { writeSheet } from "./writeSheet.js";
import { createStyleSheet } from "./writeStyles.js";
import { escapeXml } from "./xml.js";

const DECLARATION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const PACKAGE_NAMESPACE = "http://schemas.openxmlformats.org/package/2006";
const LINK_NAMESPACE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml";

/** Bytes of an `.xlsx` file with every sheet of a workbook. */
export function writeXlsx({ sheets, activeId }: Workbook): Uint8Array<ArrayBuffer> {
  const styleSheet = createStyleSheet();
  const activeIndex = sheets.findIndex(({ id }) => id === activeId);
  const sheetParts = sheets.map(
    (sheet, index) => [`xl/worksheets/sheet${index + 1}.xml`, writeSheet(sheet, styleSheet, index === activeIndex)] as const,
  );
  const parts: Readonly<Record<string, string>> = {
    "[Content_Types].xml": [
      `<Types xmlns="${PACKAGE_NAMESPACE}/content-types">`,
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
      '<Default Extension="xml" ContentType="application/xml"/>',
      `<Override PartName="/xl/workbook.xml" ContentType="${CONTENT_TYPE}.sheet.main+xml"/>`,
      `<Override PartName="/xl/styles.xml" ContentType="${CONTENT_TYPE}.styles+xml"/>`,
      ...sheetParts.map(([path]) => `<Override PartName="/${path}" ContentType="${CONTENT_TYPE}.worksheet+xml"/>`),
      "</Types>",
    ].join(""),
    "_rels/.rels": writeLinks([["officeDocument", "xl/workbook.xml"]]),
    "xl/workbook.xml": [
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${LINK_NAMESPACE}">`,
      `<bookViews><workbookView activeTab="${activeIndex}"/></bookViews>`,
      `<sheets>${sheets.map(({ name }, index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("")}</sheets>`,
      "</workbook>",
    ].join(""),
    "xl/_rels/workbook.xml.rels": writeLinks([
      ...sheets.map((_sheet, index) => ["worksheet", `worksheets/sheet${index + 1}.xml`] as const),
      ["styles", "styles.xml"],
    ]),
    "xl/styles.xml": styleSheet.toXml(),
    ...Object.fromEntries(sheetParts),
  };
  return zipSync(Object.fromEntries(Object.entries(parts).map(([path, xml]) => [path, strToU8(DECLARATION + xml)])));
}

function writeLinks(links: readonly (readonly [kind: string, target: string])[]): string {
  const entries = links.map(
    ([kind, target], index) => `<Relationship Id="rId${index + 1}" Type="${LINK_NAMESPACE}/${kind}" Target="${target}"/>`,
  );
  return `<Relationships xmlns="${PACKAGE_NAMESPACE}/relationships">${entries.join("")}</Relationships>`;
}
