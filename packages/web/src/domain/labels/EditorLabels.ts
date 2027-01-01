import type { HorizontalAlignment, TableNotice } from "@table-editor/core";

import type { FontGroup } from "@/domain/FontChoice.js";

/** Text of the editor in one language. */
export interface EditorLabels {
  readonly tableTools: string;
  readonly formatTools: string;
  readonly undo: string;
  readonly redo: string;
  readonly openFile: string;
  readonly insertRow: string;
  readonly insertColumn: string;
  readonly deleteRow: string;
  readonly deleteColumn: string;
  readonly sortAscending: string;
  readonly sortDescending: string;
  readonly transpose: string;
  readonly cut: string;
  readonly copy: string;
  readonly clearValues: string;
  readonly clearFormat: string;
  readonly font: string;
  readonly defaultFont: string;
  readonly searchFonts: string;
  readonly noFonts: string;
  readonly addFont: string;
  readonly fontGroups: Readonly<Record<FontGroup, string>>;
  readonly fontSize: string;
  readonly fontSizes: string;
  readonly bold: string;
  readonly italic: string;
  readonly underline: string;
  readonly strikethrough: string;
  readonly textColor: string;
  readonly automaticColor: string;
  readonly background: string;
  readonly noBackground: string;
  readonly otherColor: string;
  readonly alignments: Readonly<Record<HorizontalAlignment, string>>;
  readonly rangeField: string;
  readonly valueField: string;
  readonly selectAll: string;
  readonly fillHandle: string;
  readonly cellMenu: string;
  readonly dropFile: string;
  readonly sheets: string;
  readonly sheetList: string;
  readonly currentSheet: string;
  readonly newSheet: string;
  /** Name of the nth sheet. */
  readonly sheetName: (number: number) => string;
  readonly sheetTabHint: string;
  readonly renameSheet: string;
  readonly duplicateSheet: string;
  readonly moveLeft: string;
  readonly moveRight: string;
  readonly deleteSheet: string;
  readonly mean: string;
  readonly count: string;
  readonly sum: string;
  /** Label of a cell for screen readers. */
  readonly cell: (address: string, text: string) => string;
  readonly describeNotice: (notice: TableNotice) => string;
}
