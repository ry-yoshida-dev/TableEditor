import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type CellStyle, createWorkbook, DEFAULT_CELL_STYLE, getSheet, type SheetContent, TableSession } from "@table-editor/core";
import { strToU8, zipSync } from "fflate";

import { readXlsx, writeXlsx, type XlsxContent, XlsxFormatError } from "../src/index.js";

const pack = (parts: Readonly<Record<string, string>>): XlsxContent =>
  readXlsx(zipSync(Object.fromEntries(Object.entries(parts).map(([path, xml]) => [path, strToU8(xml)]))));
/** File with the parts Excel gives other names and prefixes. */
const packSheet = (sheet: string, parts: Readonly<Record<string, string>> = {}): SheetContent => {
  const { sheets } = pack({
    "_rels/.rels": '<Relationships><Relationship Id="a" Type="x/officeDocument" Target="/book/main.xml"/></Relationships>',
    "book/main.xml":
      '<x:workbook xmlns:x="u" xmlns:rel="v"><x:workbookPr/><x:sheets><x:sheet name="A &amp; B" rel:id="s"/></x:sheets></x:workbook>',
    "book/_rels/main.xml.rels":
      '<Relationships><Relationship Id="s" Type="x/worksheet" Target="sheets/one.xml"/><Relationship Id="t" Type="x/sharedStrings" Target="texts.xml"/><Relationship Id="y" Type="x/styles" Target="../styles.xml"/></Relationships>',
    "book/sheets/one.xml": `<worksheet>${sheet}</worksheet>`,
    ...parts,
  });
  return sheets[0] ?? assert.fail();
};

describe("writeXlsx", () => {
  it("writes what readXlsx reads back", () => {
    const border = { line: "double", color: "#ff0000" } as const;
    const style: CellStyle = {
      ...DEFAULT_CELL_STYLE,
      fontFamily: "Arial & Co",
      fontSize: 14,
      bold: true,
      italic: true,
      underline: true,
      strikethrough: true,
      color: "#d62728",
      background: "#dbe8f7",
      horizontalAlignment: "center",
      verticalAlignment: "top",
      isWrapped: true,
      numberFormat: { kind: "currency", decimals: 0, symbol: "¥" },
    };
    const session = new TableSession(
      createWorkbook('売上 "A"', [
        [1.5, " <a>\n&b ", null],
        ["_x0041_\u0001", -2e-7],
      ]),
    );
    session.selectRange({ top: 0, left: 0, bottom: 1, right: 1 });
    session.format(style);
    session.drawBorders("outside", border);
    session.selectRange({ top: 3, left: 0, bottom: 4, right: 1 });
    session.mergeCells("all");
    session.setColumnWidths({ 0: 120, 1: 64 });
    session.setRowHeights({ 1: 40, 6: 50 });
    session.freeze(1, 1);
    session.addSheet("空");
    const { workbook } = session.getSnapshot();
    const { sheets, formulaCount } = readXlsx(writeXlsx(workbook));
    const written = getSheet(workbook, "sheet-1");
    const [first, second] = sheets;
    assert.equal(formulaCount, 0);
    assert.equal(second?.name, "空");
    assert.ok(first);
    for (const key of ["name", "merges", "rowHeights", "frozenRowCount", "frozenColumnCount"] as const) {
      assert.deepEqual(first[key], written[key], key);
    }
    assert.deepEqual(
      first.table.slice(0, 2).map((row) => row.slice(0, 2)),
      [
        [1.5, " <a>\n&b "],
        ["_x0041_\u0001", -2e-7],
      ],
    );
    assert.deepEqual(first.styles[1]?.slice(0, 2), written.styles[1]?.slice(0, 2));
    assert.deepEqual([first.columnWidths[0], first.columnWidths[1]], [120, 64]);
  });
});

describe("readXlsx", () => {
  it("reads values of every type, and rows and cells without an address", () => {
    const content = packSheet(
      '<sheetData><row><c t="s"><v>0</v></c><c t="b"><v>1</v></c><c t="e"><v>#N/A</v></c></row><row r="3"><c r="B3"><f>1+1</f><v>2</v></c><c r="D3" t="str"><f>x</f><v>ab</v></c></row></sheetData>',
      { "book/texts.xml": "<sst><si><r><t>漢</t></r><r><t>字</t></r><rPh><t>かんじ</t></rPh></si></sst>" },
    );
    assert.equal(content.name, "A & B");
    assert.deepEqual(content.table, [["漢字", "TRUE", "#N/A"], [], [null, 2, null, "ab"]]);
  });
  it("reads theme, indexed and tinted colors", () => {
    const styles = `<styleSheet><fonts><font><sz val="11"/><name val="游ゴシック"/></font><font><b val="0"/><color theme="4" tint="0.5"/><sz val="11"/><name val="游ゴシック"/></font></fonts>
      <fills><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="solid"><fgColor indexed="10"/></patternFill></fill></fills>
      <borders><border/><border><left style="hair"><color auto="1"/></left></border></borders>
      <cellXfs><xf fontId="0" fillId="0" borderId="0"/><xf fontId="1" fillId="1" borderId="1" numFmtId="14"/></cellXfs></styleSheet>`;
    const { styles: cells, columnWidths } = packSheet(
      '<sheetFormatPr defaultColWidth="10"/><cols><col min="2" max="16384" width="20"/></cols><sheetData><row r="1"><c r="A1" s="1"><v>1</v></c><c r="B1" s="0"><v>1</v></c></row></sheetData>',
      { "styles.xml": styles },
    );
    assert.deepEqual(cells, [
      [
        {
          ...DEFAULT_CELL_STYLE,
          color: "#a2b9e2",
          background: "#ff0000",
          borderLeft: { line: "dotted", color: "#000000" },
          numberFormat: { kind: "date", pattern: "yyyy/m/d" },
        },
        null,
      ],
    ]);
    assert.deepEqual(columnWidths, { 0: 80, 1: 160 });
  });
  it("refuses other files", () => {
    assert.throws(() => readXlsx(strToU8("a,b")), XlsxFormatError);
    assert.throws(() => pack({ "word/document.xml": "<document/>" }), XlsxFormatError);
  });
});
