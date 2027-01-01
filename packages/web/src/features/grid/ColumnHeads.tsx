import { type CellRange, formatColumn } from "@table-editor/core";
import { type PointerEvent, type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { AxisMetrics } from "@/domain/AxisMetrics.js";
import { MINIMUM_COLUMN_WIDTH } from "@/domain/cellDefaults.js";

export interface ColumnHeadsProps {
  readonly shown: CellRange;
  readonly selected: CellRange;
  readonly columns: AxisMetrics;
  readonly scrollLeft: number;
  /** Called while a border is dragged, and with null when it ends. */
  readonly onPreviewWidth: (preview: ColumnWidthPreview | null) => void;
  readonly onFitWidth: (column: number) => void;
}

/** Width a column has while its border is dragged. */
export interface ColumnWidthPreview {
  readonly column: number;
  readonly width: number;
}

type Drag =
  | { readonly kind: "select"; readonly from: number }
  | { readonly kind: "resize"; readonly column: number; readonly startX: number; readonly startWidth: number };

/** Letters above the columns: pressing selects columns, and dragging a border changes a width. */
export function ColumnHeads({ shown, selected, columns, scrollLeft, onPreviewWidth, onFitWidth }: ColumnHeadsProps): ReactElement {
  const { session, snapshot, focusGrid } = useEditor();
  const { selection } = snapshot;
  const dragRef = useRef<Drag | null>(null);
  const columnAt = (event: PointerEvent): number =>
    columns.indexAt(event.clientX - event.currentTarget.getBoundingClientRect().left + scrollLeft);
  const widthAt = (drag: Extract<Drag, { kind: "resize" }>, event: PointerEvent): number =>
    Math.max(MINIMUM_COLUMN_WIDTH, Math.round(drag.startWidth + event.clientX - drag.startX));

  const press = (event: PointerEvent): void => {
    event.preventDefault();
    session.commitDraft();
    focusGrid();
    const resized = findResized(event.target);
    const column = resized ?? columnAt(event);
    if (event.button !== 0 && (resized !== null || (selection.span === "columns" && column >= selected.left && column <= selected.right))) {
      return;
    }
    if (resized === null) {
      const from = event.shiftKey ? selection.anchor.column : column;
      session.selectSpan("columns", from, column);
      dragRef.current = { kind: "select", from };
    } else {
      dragRef.current = { kind: "resize", column, startX: event.clientX, startWidth: columns.sizeOf(column) };
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent): void => {
    const drag = dragRef.current;
    if (drag?.kind === "resize") {
      onPreviewWidth({ column: drag.column, width: widthAt(drag, event) });
    } else if (drag?.kind === "select" && columnAt(event) !== selection.focus.column) {
      session.selectSpan("columns", drag.from, columnAt(event));
    }
  };
  const release = (event: PointerEvent): void => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.kind === "resize") {
      if (event.clientX !== drag.startX) {
        session.setColumnWidth(drag.column, widthAt(drag, event));
      }
      onPreviewWidth(null);
    }
  };

  const indexes = Array.from({ length: shown.right - shown.left + 1 }, (_head, offset) => shown.left + offset);
  return (
    <div
      className="te-heads te-column-heads"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onDoubleClick={({ target }) => {
        const resized = findResized(target);
        if (resized !== null) {
          onFitWidth(resized);
        }
      }}
    >
      <div style={{ transform: `translateX(${-scrollLeft}px)` }}>
        {indexes.map((column) => (
          <div
            key={column}
            className="te-head"
            data-column={column}
            data-selected={column >= selected.left && column <= selected.right}
            style={{ left: columns.startOf(column), width: columns.sizeOf(column) }}
          >
            {formatColumn(column)}
            <span className="te-resizer" data-resize-column={column} />
          </div>
        ))}
      </div>
    </div>
  );
}

function findResized(target: EventTarget): number | null {
  const column = target instanceof HTMLElement ? target.dataset["resizeColumn"] : undefined;
  return column === undefined ? null : Number(column);
}
