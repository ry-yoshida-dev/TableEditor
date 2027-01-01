import { type BorderLine, type CellBorder, type CellRange, type CellStyle, getCell, type Grid } from "@table-editor/core";

/** Straight line along several cells. */
export interface BorderRun {
  /** Whether it lies between rows or between columns. */
  readonly axis: "row" | "column";
  /** Row or column it is before. */
  readonly at: number;
  /** First and last column, or row, it goes along. */
  readonly from: number;
  readonly to: number;
  readonly border: CellBorder;
}

/** How each kind of line is drawn. */
export const BORDER_LINES: Readonly<
  Record<BorderLine, { readonly width: number; readonly css: "solid" | "dashed" | "dotted" | "double" }>
> = {
  thin: { width: 1, css: "solid" },
  medium: { width: 2, css: "solid" },
  thick: { width: 3, css: "solid" },
  dashed: { width: 1, css: "dashed" },
  dotted: { width: 1, css: "dotted" },
  double: { width: 3, css: "double" },
};

/** Lines in and around a range, joined where they go on alike. */
export function findBorderRuns(styles: Grid<CellStyle>, { top, left, bottom, right }: CellRange): readonly BorderRun[] {
  const rowBorder = (row: number, column: number): CellBorder | null =>
    getCell(styles, row - 1, column)?.borderBottom ?? getCell(styles, row, column)?.borderTop ?? null;
  const columnBorder = (column: number, row: number): CellBorder | null =>
    getCell(styles, row, column - 1)?.borderRight ?? getCell(styles, row, column)?.borderLeft ?? null;
  return [
    ...listIndexes(left, right + 1).flatMap((at) => joinRuns("column", at, top, bottom, columnBorder)),
    ...listIndexes(top, bottom + 1).flatMap((at) => joinRuns("row", at, left, right, rowBorder)),
  ];
}

function joinRuns(
  axis: BorderRun["axis"],
  at: number,
  from: number,
  to: number,
  borderAt: (at: number, along: number) => CellBorder | null,
): readonly BorderRun[] {
  const runs: BorderRun[] = [];
  for (const along of listIndexes(from, to)) {
    const border = borderAt(at, along);
    const last = runs.at(-1);
    if (border !== null && last?.to === along - 1 && last.border.line === border.line && last.border.color === border.color) {
      runs[runs.length - 1] = { ...last, to: along };
    } else if (border !== null) {
      runs.push({ axis, at, from: along, to: along, border });
    }
  }
  return runs;
}

function listIndexes(first: number, last: number): readonly number[] {
  return Array.from({ length: Math.max(last - first + 1, 0) }, (_index, offset) => first + offset);
}
