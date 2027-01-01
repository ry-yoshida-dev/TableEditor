import { type CellPosition, isInRange, measureGrid, resolveSelection } from "@table-editor/core";
import { type MouseEvent, type PointerEvent, type ReactElement, type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { useViewport } from "@/behaviors/useViewport.js";
import { anchorAt, type PopupAnchor } from "@/components/PopupAnchor.js";
import { createAxisMetrics } from "@/domain/AxisMetrics.js";
import { DEFAULT_COLUMN_WIDTH } from "@/domain/cellDefaults.js";
import { DEFAULT_ROW_HEIGHT, measureRowHeights } from "@/domain/rowHeights.js";

import { CellInput } from "./CellInput.js";
import { ColumnHeads, type ColumnWidthPreview } from "./ColumnHeads.js";
import { type FillPreview, findFilledRange, planFill } from "./FillPreview.js";
import { GridCells } from "./GridCells.js";
import { GridOutline } from "./GridOutline.js";
import { measureColumnWidth } from "./measureColumnWidth.js";
import { RowHeads } from "./RowHeads.js";

export interface GridProps {
  /** Field that takes what is typed. */
  readonly inputRef: RefObject<HTMLTextAreaElement | null>;
  /** Called with the place for the menu of the cells. */
  readonly onOpenMenu: (anchor: PopupAnchor) => void;
}

/** The cells of the active sheet with their heads. Only those in view are drawn. */
export function Grid({ inputRef, onOpenMenu }: GridProps): ReactElement {
  const { session, snapshot, labels, focusGrid } = useEditor();
  const { workbook, selection, revealed, draft } = snapshot;
  const sheet = session.getActiveSheet();
  const bodyRef = useRef<HTMLDivElement>(null);
  const { viewport, measure } = useViewport(bodyRef);
  const dragRef = useRef<"cells" | "fill" | null>(null);
  const revealedRef = useRef<CellPosition | null>(null);
  const scrollsRef = useRef(new Map<string, { readonly left: number; readonly top: number }>());
  const [fillPreview, setFillPreview] = useState<FillPreview | null>(null);
  const [widthPreview, setWidthPreview] = useState<ColumnWidthPreview | null>(null);

  const rows = useMemo(() => createAxisMetrics(DEFAULT_ROW_HEIGHT, measureRowHeights(sheet.styles)), [sheet.styles]);
  const columns = useMemo(() => {
    const widths = new Map(Object.entries(sheet.columnWidths).map(([column, width]) => [Number(column), width]));
    if (widthPreview !== null) {
      widths.set(widthPreview.column, widthPreview.width);
    }
    return createAxisMetrics(DEFAULT_COLUMN_WIDTH, widths);
  }, [sheet.columnWidths, widthPreview]);
  const size = useMemo(() => measureGrid(sheet, selection), [sheet, selection]);
  const selected = resolveSelection(selection, size);
  const { anchor } = selection;
  const top = rows.indexAt(viewport.top);
  const left = columns.indexAt(viewport.left);
  const bottom = Math.min(size.rowCount - 1, rows.indexAt(viewport.top + viewport.height));
  const right = Math.min(size.columnCount - 1, columns.indexAt(viewport.left + viewport.width));
  const shown = useMemo(() => ({ top, left, bottom, right }), [top, left, bottom, right]);

  // Each sheet comes back where it was scrolled to.
  useLayoutEffect(() => {
    const { left: scrollLeft, top: scrollTop } = scrollsRef.current.get(workbook.activeId) ?? { left: 0, top: 0 };
    bodyRef.current?.scrollTo(scrollLeft, scrollTop);
    measure();
  }, [workbook.activeId, measure]);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (body !== null && revealed !== null && revealedRef.current !== revealed) {
      const cellLeft = columns.startOf(revealed.column);
      const cellTop = rows.startOf(revealed.row);
      body.scrollLeft = scrollToShow(body.scrollLeft, body.clientWidth, cellLeft, columns.sizeOf(revealed.column));
      body.scrollTop = scrollToShow(body.scrollTop, body.clientHeight, cellTop, rows.sizeOf(revealed.row));
    }
    revealedRef.current = revealed;
  }, [revealed, rows, columns]);

  const cellAt = (event: PointerEvent): CellPosition => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      row: Math.min(size.rowCount - 1, rows.indexAt(event.clientY - bounds.top + event.currentTarget.scrollTop)),
      column: Math.min(size.columnCount - 1, columns.indexAt(event.clientX - bounds.left + event.currentTarget.scrollLeft)),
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

  return (
    <div className="te-grid" onContextMenu={openMenu}>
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
        shown={shown}
        selected={selected}
        columns={columns}
        scrollLeft={viewport.left}
        onPreviewWidth={setWidthPreview}
        onFitWidth={(column) => session.setColumnWidth(column, measureColumnWidth(sheet, column, readFont(bodyRef.current)))}
      />
      <RowHeads shown={shown} selected={selected} rows={rows} scrollTop={viewport.top} />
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
          if (isFillHandle(target)) {
            session.fillBesideNeighbor();
          } else if (draft === null) {
            session.editActiveCell();
          }
        }}
      >
        <div className="te-canvas" style={{ width: columns.startOf(size.columnCount), height: rows.startOf(size.rowCount) }}>
          <GridCells sheet={sheet} shown={shown} rows={rows} columns={columns} />
          <GridOutline range={selected} rows={rows} columns={columns} kind="selection" handleLabel={labels.fillHandle} />
          <GridOutline
            range={{ top: anchor.row, left: anchor.column, bottom: anchor.row, right: anchor.column }}
            rows={rows}
            columns={columns}
            kind="active"
          />
          {fillPreview !== null && <GridOutline range={findFilledRange(selected, fillPreview)} rows={rows} columns={columns} kind="fill" />}
          <CellInput
            inputRef={inputRef}
            left={columns.startOf(anchor.column)}
            top={rows.startOf(anchor.row)}
            width={columns.sizeOf(anchor.column)}
            height={rows.sizeOf(anchor.row)}
            rowsPerPage={Math.max(1, Math.floor(viewport.height / DEFAULT_ROW_HEIGHT) - 1)}
          />
        </div>
      </div>
    </div>
  );
}

function scrollToShow(scroll: number, viewSize: number, start: number, size: number): number {
  return start < scroll ? start : Math.max(scroll, Math.min(start, start + size - viewSize));
}

function isFillHandle(target: EventTarget): boolean {
  return target instanceof HTMLElement && target.dataset["fillHandle"] !== undefined;
}

function readFont(element: Element | null): string {
  return element === null ? "sans-serif" : getComputedStyle(element).fontFamily;
}
