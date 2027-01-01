import type { CellRange } from "@table-editor/core";
import { type PointerEvent, type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { AxisMetrics } from "@/domain/AxisMetrics.js";

export interface RowHeadsProps {
  readonly shown: CellRange;
  readonly selected: CellRange;
  readonly rows: AxisMetrics;
  readonly scrollTop: number;
}

/** Numbers beside the rows: pressing selects rows. */
export function RowHeads({ shown, selected, rows, scrollTop }: RowHeadsProps): ReactElement {
  const { session, snapshot, focusGrid } = useEditor();
  const { selection } = snapshot;
  const fromRef = useRef<number | null>(null);
  const rowAt = (event: PointerEvent): number => rows.indexAt(event.clientY - event.currentTarget.getBoundingClientRect().top + scrollTop);

  const press = (event: PointerEvent): void => {
    event.preventDefault();
    session.commitDraft();
    focusGrid();
    const row = rowAt(event);
    if (event.button !== 0 && selection.span === "rows" && row >= selected.top && row <= selected.bottom) {
      return;
    }
    const from = event.shiftKey ? selection.anchor.row : row;
    session.selectSpan("rows", from, row);
    fromRef.current = from;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const indexes = Array.from({ length: shown.bottom - shown.top + 1 }, (_head, offset) => shown.top + offset);
  return (
    <div
      className="te-heads te-row-heads"
      onPointerDown={press}
      onPointerMove={(event) => {
        if (fromRef.current !== null && rowAt(event) !== selection.focus.row) {
          session.selectSpan("rows", fromRef.current, rowAt(event));
        }
      }}
      onPointerUp={() => {
        fromRef.current = null;
      }}
    >
      <div style={{ transform: `translateY(${-scrollTop}px)` }}>
        {indexes.map((row) => (
          <div
            key={row}
            className="te-head"
            data-row={row}
            data-selected={row >= selected.top && row <= selected.bottom}
            style={{ top: rows.startOf(row), height: rows.sizeOf(row), lineHeight: `${rows.sizeOf(row) - 1}px` }}
          >
            {row + 1}
          </div>
        ))}
      </div>
    </div>
  );
}
