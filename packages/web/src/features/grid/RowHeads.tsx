import type { CellRange } from "@table-editor/core";
import { type PointerEvent, type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { type AxisView, findFrozenSpan, findScrolledSpan, indexAtPoint, type ItemSpan, measureFrozen } from "@/domain/AxisView.js";
import { MINIMUM_ROW_HEIGHT } from "@/domain/rowHeights.js";

import { listResized, type SizePreview } from "./SizePreview.js";

export interface RowHeadsProps {
  readonly view: AxisView;
  readonly selected: CellRange;
  /** Called while a border is dragged, and with null when it ends. */
  readonly onPreviewHeight: (preview: SizePreview | null) => void;
}

type Drag =
  | { readonly kind: "select"; readonly from: number }
  | { readonly kind: "resize"; readonly row: number; readonly startY: number; readonly startHeight: number };

/** Numbers beside the rows: pressing selects rows, and dragging a border changes a height. */
export function RowHeads({ view, selected, onPreviewHeight }: RowHeadsProps): ReactElement {
  const { session, snapshot, isReadOnly, focusGrid } = useEditor();
  const { selection } = snapshot;
  const dragRef = useRef<Drag | null>(null);
  const rowAt = (event: PointerEvent): number => indexAtPoint(view, event.clientY - event.currentTarget.getBoundingClientRect().top);
  const heightAt = (drag: Extract<Drag, { kind: "resize" }>, event: PointerEvent): number =>
    Math.max(MINIMUM_ROW_HEIGHT, Math.round(drag.startHeight + event.clientY - drag.startY));

  const resize = (row: number, height: number | null): void => {
    const resized = listResized(row, selected.top, selected.bottom, selection.span === "rows");
    session.setRowHeights(Object.fromEntries(resized.map((each) => [each, height])));
  };

  const press = (event: PointerEvent): void => {
    event.preventDefault();
    session.commitDraft();
    focusGrid();
    const resized = findResized(event.target);
    const row = resized ?? rowAt(event);
    if (event.button !== 0 && (resized !== null || (selection.span === "rows" && row >= selected.top && row <= selected.bottom))) {
      return;
    }
    if (resized === null) {
      const from = event.shiftKey ? selection.anchor.row : row;
      session.selectSpan("rows", from, row);
      dragRef.current = { kind: "select", from };
    } else {
      dragRef.current = { kind: "resize", row, startY: event.clientY, startHeight: view.metrics.sizeOf(row) };
    }
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent): void => {
    const drag = dragRef.current;
    if (drag?.kind === "resize") {
      onPreviewHeight({ index: drag.row, size: heightAt(drag, event) });
    } else if (drag?.kind === "select" && rowAt(event) !== selection.focus.row) {
      session.selectSpan("rows", drag.from, rowAt(event));
    }
  };
  const release = (event: PointerEvent): void => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.kind === "resize") {
      if (event.clientY !== drag.startY) {
        resize(drag.row, heightAt(drag, event));
      }
      onPreviewHeight(null);
    } else if (drag !== null && snapshot.isPainting) {
      session.paintStyles();
    }
  };

  const renderHeads = ({ first, last }: ItemSpan): readonly ReactElement[] =>
    Array.from({ length: Math.max(last - first + 1, 0) }, (_head, offset) => first + offset).map((row) => (
      <div
        key={row}
        className="te-head"
        data-row={row}
        data-selected={row >= selected.top && row <= selected.bottom}
        style={{ top: view.metrics.startOf(row), height: view.metrics.sizeOf(row), lineHeight: `${view.metrics.sizeOf(row) - 1}px` }}
      >
        {row + 1}
        {!isReadOnly && <span className="te-resizer" data-resize-row={row} />}
      </div>
    ));
  return (
    <div
      className="te-heads te-row-heads"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onDoubleClick={({ clientX, clientY }) => {
        // The element that captured the pointer is the target.
        const resized = findResized(document.elementFromPoint(clientX, clientY));
        if (resized !== null) {
          resize(resized, null);
        }
      }}
    >
      <div style={{ transform: `translateY(${-view.scroll}px)` }}>{renderHeads(findScrolledSpan(view))}</div>
      {view.frozenCount > 0 && (
        <div className="te-frozen-heads" style={{ height: measureFrozen(view) }}>
          {renderHeads(findFrozenSpan(view))}
        </div>
      )}
    </div>
  );
}

function findResized(target: EventTarget | null): number | null {
  const row = target instanceof HTMLElement ? target.dataset["resizeRow"] : undefined;
  return row === undefined ? null : Number(row);
}
