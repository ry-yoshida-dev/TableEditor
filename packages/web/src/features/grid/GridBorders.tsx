import type { CellRange, CellStyle, Grid } from "@table-editor/core";
import { type CSSProperties, memo, type ReactElement, useMemo } from "react";

import type { AxisMetrics } from "@/domain/AxisMetrics.js";
import { BORDER_LINES, type BorderRun, findBorderRuns } from "@/domain/borderLines.js";

export interface GridBordersProps {
  readonly styles: Grid<CellStyle>;
  /** Cells whose lines are drawn. */
  readonly shown: CellRange;
  readonly rows: AxisMetrics;
  readonly columns: AxisMetrics;
}

/** Lines drawn between cells. They lie over the cells, so that they meet at the corners. */
export const GridBorders = memo(function GridBorders({ styles, shown, rows, columns }: GridBordersProps): ReactElement {
  const runs = useMemo(() => findBorderRuns(styles, shown), [styles, shown]);
  return (
    <>
      {runs.map((run) => (
        <div key={`${run.axis}:${run.at}:${run.from}`} className="te-border" style={placeRun(run, rows, columns)} />
      ))}
    </>
  );
});

function placeRun({ axis, at, from, to, border }: BorderRun, rows: AxisMetrics, columns: AxisMetrics): CSSProperties {
  const { width, css } = BORDER_LINES[border.line];
  const [across, along] = axis === "row" ? [rows, columns] : [columns, rows];
  // The line covers the one between the cells, and the ends reach over the corners.
  const before = Math.ceil(width / 2);
  const place = Math.max(across.startOf(at) - before, 0);
  const start = Math.max(along.startOf(from) - before, 0);
  const length = along.startOf(to + 1) + width - before - start;
  const line = `${width}px ${css} ${border.color}`;
  return axis === "row"
    ? { top: place, left: start, width: length, borderTop: line }
    : { left: place, top: start, height: length, borderLeft: line };
}
