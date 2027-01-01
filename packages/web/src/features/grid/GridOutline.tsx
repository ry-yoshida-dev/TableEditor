import type { CellRange } from "@table-editor/core";
import type { ReactElement } from "react";

import type { AxisMetrics } from "@/domain/AxisMetrics.js";

export interface GridOutlineProps {
  readonly range: CellRange;
  readonly rows: AxisMetrics;
  readonly columns: AxisMetrics;
  readonly kind: "selection" | "active" | "fill";
  /** Tooltip of the handle at the corner; without it there is no handle. */
  readonly handleLabel?: string;
}

/** Frame around a range of cells. */
export function GridOutline({ range, rows, columns, kind, handleLabel }: GridOutlineProps): ReactElement {
  const left = columns.startOf(range.left);
  const top = rows.startOf(range.top);
  return (
    <div
      className={`te-outline te-outline-${kind}`}
      style={{ left, top, width: columns.startOf(range.right + 1) - left, height: rows.startOf(range.bottom + 1) - top }}
    >
      {handleLabel !== undefined && <span className="te-fill-handle" data-fill-handle title={handleLabel} />}
    </div>
  );
}
