import { anchorAt, type PopupAnchor } from "@style-controls/web";
import { type CellPosition, type CellRange, findMerge, isInRange, measureGrid } from "@table-editor/core";
import { type MouseEvent, type PointerEvent, type ReactElement, type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { useViewport } from "@/behaviors/useViewport.js";
import { createAxisMetrics } from "@/domain/AxisMetrics.js";
import {
  type AxisView,
  findFrozenSpan,
  findScrolledSpan,
  indexAtPoint,
  type ItemSpan,
  measureFrozen,
  offsetOf,
  scrollToShow,
} from "@/domain/AxisView.js";
import { DEFAULT_COLUMN_WIDTH } from "@/domain/cellDefaults.js";
import { DEFAULT_ROW_HEIGHT } from "@/domain/rowHeights.js";

import { CellInput } from "./CellInput.js";
import { ColumnHeads } from "./ColumnHeads.js";
import { type FillPreview, findFilledRange, planFill } from "./FillPreview.js";
import { FrozenPane } from "./FrozenPane.js";
import { GridLayer, type GridLayerProps } from "./GridLayer.js";
import { measureColumnWidth } from "./measureColumnWidth.js";
import { RowHeads } from "./RowHeads.js";
import { type SizePreview, toSizeMap, withPreview } from "./SizePreview.js";
import { useRowHeights } from "./useRowHeights.js";

export interface GridProps {
  /** Field that takes what is typed. */
  readonly inputRef: RefObject<HTMLTextAreaElement | null>;
  /** Called with the place for the menu of the cells. */
  readonly onOpenMenu: (anchor: PopupAnchor) => void;
}

/** The cells of the active sheet with their heads. Only those in view are drawn. */
export function Grid({ inputRef, onOpenMenu }: GridProps): ReactElement {
  const { session, snapshot, labels, isReadOnly, focusGrid } = useEditor();
  const { workbook, selection, revealed, draft } = snapshot;
  const sheet = session.getActiveSheet();
  const bodyRef = useRef<HTMLDivElement>(null);
  const { viewport, measure } = useViewport(bodyRef);
  const dragRef = useRef<"cells" | "fill" | null>(null);
  const revealedRef = useRef<CellPosition | null>(null);
  const scrollsRef = useRef(new Map<string, { readonly left: number; readonly top: number }>());
  const [fillPreview, setFillPreview] = useState<FillPreview | null>(null);
  const [widthPreview, setWidthPreview] = useState<SizePreview | null>(null);
  const [heightPreview, setHeightPreview] = useState<SizePreview | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const rowHeights = useRowHeights(sheet, canvasRef);

  const rows = useMemo(() => createAxisMetrics(DEFAULT_ROW_HEIGHT, withPreview(rowHeights, heightPreview)), [rowHeights, heightPreview]);
  const columns = useMemo(
    () => createAxisMetrics(DEFAULT_COLUMN_WIDTH, withPreview(toSizeMap(sheet.columnWidths), widthPreview)),
    [sheet.columnWidths, widthPreview],
  );
  const size = useMemo(() => measureGrid(sheet, selection), [sheet, selection]);
  const selected = session.getSelectedRange();
  const active = session.getActiveCell();
  const activeRange = findMerge(sheet.merges, active.row, active.column) ?? {
    top: active.row,
    left: active.column,
    bottom: active.row,
    right: active.column,
  };
  const rowView: AxisView = {
    metrics: rows,
    count: size.rowCount,
    frozenCount: sheet.frozenRowCount,
    scroll: viewport.top,
    size: viewport.height,
  };
  const columnView: AxisView = {
    metrics: columns,
    count: size.columnCount,
    frozenCount: sheet.frozenColumnCount,
    scroll: viewport.left,
    size: viewport.width,
  };
  const shownRows = findScrolledSpan(rowView);
  const shownColumns = findScrolledSpan(columnView);
  const frozenRows = findFrozenSpan(rowView);
  const frozenColumns = findFrozenSpan(columnView);
  const shown = useShownRange(shownRows, shownColumns);
  const shownInRows = useShownRange(frozenRows, shownColumns);
  const shownInColumns = useShownRange(shownRows, frozenColumns);
  const shownInCorner = useShownRange(frozenRows, frozenColumns);
  const width = columns.startOf(size.columnCount);
  const height = rows.startOf(size.rowCount);

  // Each sheet comes back where it was scrolled to.
  useLayoutEffect(() => {
    const { left: scrollLeft, top: scrollTop } = scrollsRef.current.get(workbook.activeId) ?? { left: 0, top: 0 };
    bodyRef.current?.scrollTo(scrollLeft, scrollTop);
    measure();
  }, [workbook.activeId, measure]);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (body !== null && revealed !== null && revealedRef.current !== revealed) {
      // The viewport may be older than what was scrolled since.
      body.scrollLeft = scrollToShow({ ...columnView, scroll: body.scrollLeft, size: body.clientWidth }, revealed.column);
      body.scrollTop = scrollToShow({ ...rowView, scroll: body.scrollTop, size: body.clientHeight }, revealed.row);
    }
    revealedRef.current = revealed;
  });

  const cellAt = (event: PointerEvent): CellPosition => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      row: indexAtPoint(rowView, event.clientY - bounds.top),
      column: indexAtPoint(columnView, event.clientX - bounds.left),
    };
  };
  const press = (event: PointerEvent): void => {
    const body = event.currentTarget;
    const bounds = body.getBoundingClientRect();
    const isOnScrollbar = event.clientX > bounds.left + body.clientWidth || event.clientY > bounds.top + body.clientHeight;
    if (isOnScrollbar || (event.target === inputRef.current && draft !== null)) {
      return;
    }
    event.preventDefault();
    session.commitDraft();
    focusGrid();
    if (isFillHandle(event.target)) {
      dragRef.current = "fill";
    } else {
      const cell = cellAt(event);
      if (event.button !== 0 && isInRange(selected, cell.row, cell.column)) {
        return;
      }
      session.goTo(cell, event.shiftKey);
      dragRef.current = event.button === 0 ? "cells" : null;
    }
    if (dragRef.current !== null) {
      body.setPointerCapture(event.pointerId);
    }
  };
  const move = (event: PointerEvent): void => {
    if (dragRef.current === null) {
      return;
    }
    const cell = cellAt(event);
    if (dragRef.current === "fill") {
      setFillPreview(planFill(selected, cell));
    } else if (cell.row !== selection.focus.row || cell.column !== selection.focus.column) {
      session.goTo(cell, true);
    }
  };
  const release = (): void => {
    if (dragRef.current === "fill" && fillPreview !== null) {
      session.fill(fillPreview.direction, fillPreview.count);
    } else if (dragRef.current === "cells" && snapshot.isPainting) {
      session.paintStyles();
    }
    dragRef.current = null;
    setFillPreview(null);
  };
  const openMenu = (event: MouseEvent): void => {
    if (event.target !== inputRef.current || draft === null) {
      event.preventDefault();
      onOpenMenu(anchorAt(event));
    }
  };

  const layer: Omit<GridLayerProps, "shown"> = {
    sheet,
    rows,
    columns,
    selected,
    active: activeRange,
    filled: fillPreview === null ? null : findFilledRange(selected, fillPreview),
    ...(!isReadOnly && { handleLabel: labels.fillHandle }),
  };
  return (
    <div className="te-grid" data-painting={snapshot.isPainting} onContextMenu={openMenu}>
      <button
        type="button"
        className="te-corner"
        aria-label={labels.selectAll}
        title={`${labels.selectAll} (Ctrl+A)`}
        onClick={() => {
          session.commitDraft();
          session.selectAll();
          focusGrid();
        }}
      />
      <ColumnHeads
        view={columnView}
        selected={selected}
        onPreviewWidth={setWidthPreview}
        measureFit={(column) => measureColumnWidth(sheet, column, readFont(bodyRef.current))}
      />
      <RowHeads view={rowView} selected={selected} onPreviewHeight={setHeightPreview} />
      <div
        ref={bodyRef}
        className="te-body"
        onScroll={({ currentTarget }) => {
          scrollsRef.current.set(workbook.activeId, { left: currentTarget.scrollLeft, top: currentTarget.scrollTop });
          measure();
        }}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onDoubleClick={({ target }) => {
          if (isReadOnly) {
            return;
          }
          if (isFillHandle(target)) {
            session.fillBesideNeighbor();
          } else if (draft === null) {
            session.editActiveCell();
          }
        }}
      >
        <div ref={canvasRef} className="te-canvas" style={{ width, height }}>
          <GridLayer {...layer} shown={shown} />
          {sheet.frozenRowCount > 0 && (
            <FrozenPane kind="rows" width={width} height={measureFrozen(rowView)}>
              <GridLayer {...layer} shown={shownInRows} />
            </FrozenPane>
          )}
          {sheet.frozenColumnCount > 0 && (
            <FrozenPane kind="columns" width={measureFrozen(columnView)} height={height}>
              <GridLayer {...layer} shown={shownInColumns} />
            </FrozenPane>
          )}
          {sheet.frozenRowCount > 0 && sheet.frozenColumnCount > 0 && (
            <FrozenPane kind="corner" width={measureFrozen(columnView)} height={measureFrozen(rowView)}>
              <GridLayer {...layer} shown={shownInCorner} />
            </FrozenPane>
          )}
          <CellInput
            inputRef={inputRef}
            left={columns.startOf(active.column) + offsetOf(columnView, active.column)}
            top={rows.startOf(active.row) + offsetOf(rowView, active.row)}
            width={columns.startOf(activeRange.right + 1) - columns.startOf(active.column)}
            height={rows.startOf(activeRange.bottom + 1) - rows.startOf(active.row)}
            rowsPerPage={Math.max(1, Math.floor(viewport.height / DEFAULT_ROW_HEIGHT) - 1)}
          />
        </div>
      </div>
    </div>
  );
}

/** Range of rows and columns, the same object until one of its ends changes. */
function useShownRange({ first: top, last: bottom }: ItemSpan, { first: left, last: right }: ItemSpan): CellRange {
  return useMemo(() => ({ top, left, bottom, right }), [top, left, bottom, right]);
}

function isFillHandle(target: EventTarget): boolean {
  return target instanceof HTMLElement && target.dataset["fillHandle"] !== undefined;
}

function readFont(element: Element | null): string {
  return element === null ? "sans-serif" : getComputedStyle(element).fontFamily;
}
