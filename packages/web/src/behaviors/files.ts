import { decodeTableFile, formatCommaSeparated, parseTableFile, type TableSession, toPlainTable } from "@table-editor/core";

const WORKBOOK_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Put the content of a workbook, CSV or TSV file into new sheets of a session. */
export async function openFile(session: TableSession, file: File): Promise<void> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!isWorkbook(bytes)) {
    session.openTable(file.name, parseTableFile(decodeTableFile(buffer)));
    return;
  }
  // Loaded when needed, as many users never open a workbook.
  const { readXlsx, XlsxFormatError } = await import("@table-editor/xlsx");
  try {
    const { sheets, formulaCount } = readXlsx(bytes);
    session.openSheets(file.name, sheets, formulaCount);
  } catch (error: unknown) {
    if (!(error instanceof XlsxFormatError)) {
      throw error;
    }
    session.notify({ kind: "fileRefused", name: file.name });
  }
}

/** Have the browser save every sheet as an Excel workbook. */
export async function saveWorkbook(session: TableSession, name: string): Promise<void> {
  session.commitDraft();
  const { writeXlsx } = await import("@table-editor/xlsx");
  saveFile(`${name}.xlsx`, new Blob([writeXlsx(session.getSnapshot().workbook)], { type: WORKBOOK_TYPE }));
}

/** Have the browser save the sheet shown as a CSV file. */
export function saveSheet(session: TableSession): void {
  session.commitDraft();
  const sheet = session.getActiveSheet();
  // Excel takes a file without the mark at its start for one in the encoding of the system.
  saveFile(`${sheet.name}.csv`, new Blob(["\uFEFF", formatCommaSeparated(toPlainTable(sheet))], { type: "text/csv;charset=utf-8" }));
}

/** Whether bytes start as a zip archive, which a workbook is, or as the files of older versions of Excel. */
function isWorkbook(bytes: Uint8Array): boolean {
  return (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03) || (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11);
}

function saveFile(name: string, content: Blob): void {
  const url = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
