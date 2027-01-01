import type { CellPosition, CellRange, Sheet } from "@table-editor/core";
import type { ReactElement } from "react";

import type { AxisMetrics } from "@/domain/AxisMetrics.js";

import { GridBorders } from "./GridBorders.js";
import { GridCells } from "./GridCells.js";
import { GridOutline } from "./GridOutline.js";

export interface GridLayerProps {
  readonly sheet: Sheet;
  /** Cells to draw. */
  readonly shown: CellRange;
  readonly rows: AxisMetrics;
  readonly columns: AxisMetrics;
  readonly selected: CellRange;
  readonly anchor: CellPosition;
  /** Cells that letting go of the fill handle would fill. */
  readonly filled: CellRange | null;
  readonly handleLabel: string;
}

/** Cells of a range with their lines and the selection. */
export function GridLayer({ sheet, shown, rows, columns, selected, anchor, filled, handleLabel }: GridLayerProps): ReactElement {
  const active: CellRange = { top: anchor.row, left: anchor.column, bottom: anchor.row, right: anchor.column };
  return (
    <>
      <GridCells sheet={sheet} shown={shown} rows={rows} columns={columns} />
      <GridBorders styles={sheet.styles} shown={shown} rows={rows} columns={columns} />
      <GridOutline range={selected} rows={rows} columns={columns} kind="selection" handleLabel={handleLabel} />
      <GridOutline range={active} rows={rows} columns={columns} kind="active" />
      {filled !== null && <GridOutline range={filled} rows={rows} columns={columns} kind="fill" />}
    </>
  );
}
