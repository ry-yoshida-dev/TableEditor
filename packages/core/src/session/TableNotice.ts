import type { CellRange } from "../CellRange.js";
import type { SortDirection } from "../sortRows.js";
import type { StructureEdit } from "../structureEdit.js";
import type { SheetNameProblem } from "../Workbook.js";

/** What was done, or why it could not be, to be put in words by the user interface. */
export type TableNotice =
  | { readonly kind: "copied"; readonly range: CellRange }
  | { readonly kind: "pasted"; readonly rowCount: number; readonly columnCount: number }
  | { readonly kind: "structureEdited"; readonly edit: StructureEdit }
  | { readonly kind: "filled" }
  | { readonly kind: "transposed" }
  | { readonly kind: "sorted"; readonly range: CellRange; readonly column: number; readonly direction: SortDirection }
  | { readonly kind: "replaced"; readonly cellCount: number }
  | { readonly kind: "notFound" }
  /** Cells were merged, dropping the values of all but one. */
  | { readonly kind: "merged"; readonly droppedCount: number }
  /** Merged cells are in the way of sorting. */
  | { readonly kind: "mergedRefused" }
  | { readonly kind: "workbookOpened"; readonly name: string; readonly sheetCount: number; readonly formulaCount: number }
  | { readonly kind: "fileRefused"; readonly name: string }
  | { readonly kind: "sheetDeleted"; readonly name: string }
  | { readonly kind: "fileOpened"; readonly name: string; readonly rowCount: number }
  | { readonly kind: "fontAdded"; readonly name: string }
  | { readonly kind: "fontRefused"; readonly name: string }
  | { readonly kind: "sheetNameRefused"; readonly problem: SheetNameProblem }
  | { readonly kind: "rangeRefused" }
  | { readonly kind: "fontSizeRefused" }
  | { readonly kind: "clipboardRefused" };
