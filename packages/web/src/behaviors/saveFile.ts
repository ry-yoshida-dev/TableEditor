/** Have the browser save a text as a CSV file. */
export function saveCsvFile(name: string, text: string): void {
  // Excel takes a file without the mark for one in the encoding of the system.
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
