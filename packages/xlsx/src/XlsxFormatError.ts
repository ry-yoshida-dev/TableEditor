/** Raised when bytes are not a workbook that can be read, such as one with a password or in the older `.xls` format. */
export class XlsxFormatError extends Error {
  public constructor(reason: string, options?: ErrorOptions) {
    super(`The file cannot be read as an .xlsx workbook: ${reason}.`, options);
    this.name = "XlsxFormatError";
  }
}
