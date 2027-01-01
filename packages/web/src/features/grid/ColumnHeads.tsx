import { type CellRange, formatColumn } from "@table-editor/core";
import { type PointerEvent, type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { type AxisView, findFrozenSpan, findScrolledSpan, indexAtPoint, type ItemSpan, measureFrozen } from "@/domain/AxisView.js";
import { MINIMUM_COLUMN_WIDTH } from "@/domain/cellDefaults.js";

import { listResized, type SizePreview } from "./SizePreview.js";

export interface ColumnHeadsProps {
  readonly view: AxisView;
  readonly selected: CellRange;
  /** Called while a border is dragged, and with null when it ends. */
  readonly onPreviewWidth: (preview: SizePreview | null) => void;
  /** Width that shows every value of a column. */
  readonly measureFit: (column: number) => number;
}

type Drag =
  | { readonly kind: "select"; readonly from: number }
  | { readonly kind: "resize"; readonly column: number; readonly startX: number; readonly startWidth: number };

/** Letters above the columns: pressing selects columns, and dragging a border changes a width. */
export function ColumnHeads({ view, selected, onPreviewWidth, measureFit }: ColumnHeadsProps): ReactElement {
  const { session, snapshot, isReadOnly, focusGrid } = useEditor();
  const { selection } = snapshot;
  const dragRef = useRef<Drag | null>(null);
  const columnAt = (event: PointerEvent): number => indexAtPoint(view, event.clientX - event.currentTarget.getBoundingClientRect().left);
  const widthAt = (drag: Extract<Drag, { kind: "resize" }>, event: PointerEvent): number =>
    Math.max(MINIMUM_COLUMN_WIDTH, Math.round(drag.startWidth + event.clientX - drag.startX));

  const resize = (column: number, widthOf: (column: number) => number): void => {
    const resized = listResized(column, selected.left, selected.right, selection.span === "columns");
    session.setColumnWidths(Object.fromEntries(resized.map((each) => [each, widthOf(each)])));
  };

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
      dragRef.current = { kind: "resize", column, startX: event.clientX, startWidth: view.metrics.sizeOf(column) };
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent): void => {
    const drag = dragRef.current;
    if (drag?.kind === "resize") {
      onPreviewWidth({ index: drag.column, size: widthAt(drag, event) });
    } else if (drag?.kind === "select" && columnAt(event) !== selection.focus.column) {
      session.selectSpan("columns", drag.from, columnAt(event));
    }
  };
  const release = (event: PointerEvent): void => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.kind === "resize") {
      if (event.clientX !== drag.startX) {
        resize(drag.column, () => widthAt(drag, event));
      }
      onPreviewWidth(null);
    } else if (drag !== null && snapshot.isPainting) {
      session.paintStyles();
    }
  };

  const renderHeads = ({ first, last }: ItemSpan): readonly ReactElement[] =>
    Array.from({ length: Math.max(last - first + 1, 0) }, (_head, offset) => first + offset).map((column) => (
      <div
        key={column}
        className="te-head"
        data-column={column}
        data-selected={column >= selected.left && column <= selected.right}
        style={{ left: view.metrics.startOf(column), width: view.metrics.sizeOf(column) }}
      >
        {formatColumn(column)}
        {!isReadOnly && <span className="te-resizer" data-resize-column={column} />}
      </div>
    ));
  return (
    <div
      className="te-heads te-column-heads"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onDoubleClick={({ clientX, clientY }) => {
        // The element that captured the pointer is the target.
        const resized = findResized(document.elementFromPoint(clientX, clientY));
        if (resized !== null) {
          resize(resized, measureFit);
        }
      }}
    >
      <div style={{ transform: `translateX(${-view.scroll}px)` }}>{renderHeads(findScrolledSpan(view))}</div>
      {view.frozenCount > 0 && (
        <div className="te-frozen-heads" style={{ width: measureFrozen(view) }}>
          {renderHeads(findFrozenSpan(view))}
        </div>
      )}
    </div>
  );
}

function findResized(target: EventTarget | null): number | null {
  const column = target instanceof HTMLElement ? target.dataset["resizeColumn"] : undefined;
  return column === undefined ? null : Number(column);
}
