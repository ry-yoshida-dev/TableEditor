import { anchorAt, anchorTo, type PopupAnchor, PopupMenu, ToolButton } from "@style-controls/web";
import type { Sheet } from "@table-editor/core";
import { type PointerEvent, type ReactElement, useCallback, useEffect, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";
import { findTabPosition } from "@/domain/findTabPosition.js";

import { SheetMenu } from "./SheetMenu.js";
import { SheetNameField } from "./SheetNameField.js";

interface TabDrag {
  readonly id: string;
  readonly startX: number;
  /** Position among the tabs the sheet would go to, or null before the pointer moved far enough. */
  readonly position: number | null;
}

type OpenMenu =
  { readonly kind: "list"; readonly anchor: PopupAnchor } | { readonly kind: "sheet"; readonly anchor: PopupAnchor; readonly id: string };

const DRAG_THRESHOLD = 6;

/** Tabs of the sheets, to show, add, rename and reorder them; only to show them where nothing can be changed. */
export function SheetTabs(): ReactElement {
  const { session, snapshot, labels, isReadOnly, focusGrid } = useEditor();
  const { sheets, activeId } = snapshot.workbook;
  const listRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<TabDrag | null>(null);
  const [renamedId, setRenamedId] = useState<string | null>(null);
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const closeMenu = useCallback(() => {
    setMenu(null);
    focusGrid();
  }, [focusGrid]);

  useEffect(() => {
    listRef.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId, sheets.length]);

  const addSheet = (): void => session.addSheet(labels.sheetName(sheets.length + 1));
  const moveTab = (event: PointerEvent): void => {
    if (drag !== null && (drag.position !== null || Math.abs(event.clientX - drag.startX) > DRAG_THRESHOLD)) {
      const others = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-sheet]") ?? [])].filter(
        (tab) => tab.dataset["sheet"] !== drag.id,
      );
      const middles = others.map((tab) => tab.getBoundingClientRect()).map(({ left, width }) => left + width / 2);
      setDrag({ ...drag, position: findTabPosition(middles, event.clientX) });
    }
  };
  const dropTab = (): void => {
    if (drag !== null && drag.position !== null) {
      session.moveSheet(drag.id, drag.position);
    }
    setDrag(null);
    focusGrid();
  };

  return (
    <>
      <ToolButton
        label={labels.sheetList}
        isOpen={menu?.kind === "list"}
        onClick={({ currentTarget }) => setMenu(menu === null ? { kind: "list", anchor: anchorTo(currentTarget) } : null)}
      >
        <Icon name="list" />
      </ToolButton>
      <div ref={listRef} className="te-tabs" role="tablist" aria-label={labels.sheets}>
        {sheets.map((sheet, index) =>
          sheet.id === renamedId ? (
            <SheetNameField
              key={sheet.id}
              sheet={sheet}
              onClose={() => {
                setRenamedId(null);
                focusGrid();
              }}
            />
          ) : (
            <button
              key={sheet.id}
              type="button"
              role="tab"
              data-sheet={sheet.id}
              data-dragged={drag?.id === sheet.id && drag.position !== null}
              aria-selected={sheet.id === activeId}
              {...(!isReadOnly && { title: labels.sheetTabHint })}
              // Moving the element itself during a drag would end the pointer capture.
              style={{ order: findOrder(sheets, index, drag) }}
              onPointerDown={(event) => {
                event.preventDefault();
                session.activateSheet(sheet.id);
                if (event.button === 0 && !isReadOnly) {
                  setDrag({ id: sheet.id, startX: event.clientX, position: null });
                  event.currentTarget.setPointerCapture(event.pointerId);
                }
              }}
              onPointerMove={moveTab}
              onPointerUp={dropTab}
              onPointerCancel={() => setDrag(null)}
              onClick={() => session.activateSheet(sheet.id)}
              onDoubleClick={() => {
                if (!isReadOnly) {
                  setRenamedId(sheet.id);
                }
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                if (isReadOnly) {
                  return;
                }
                setMenu({ kind: "sheet", anchor: anchorAt(event), id: sheet.id });
              }}
            >
              {sheet.name}
            </button>
          ),
        )}
      </div>
      {!isReadOnly && (
        <ToolButton
          label={labels.newSheet}
          shortcut="Shift+F11"
          onClick={() => {
            addSheet();
            focusGrid();
          }}
        >
          <Icon name="plus" />
        </ToolButton>
      )}
      {menu?.kind === "list" && (
        <PopupMenu
          anchor={menu.anchor}
          label={labels.sheetList}
          onClose={closeMenu}
          groups={[
            sheets.map(({ id, name }) => ({
              label: name,
              ...(id === activeId && { hint: labels.currentSheet }),
              onSelect: () => session.activateSheet(id),
            })),
          ]}
        />
      )}
      {menu?.kind === "sheet" && (
        <SheetMenu anchor={menu.anchor} id={menu.id} onAdd={addSheet} onRename={() => setRenamedId(menu.id)} onClose={closeMenu} />
      )}
    </>
  );
}

/** Place of a tab while one is dragged; twice the position leaves room between the others for the dragged one. */
function findOrder(sheets: readonly Sheet[], index: number, drag: TabDrag | null): number {
  const from = sheets.findIndex((sheet) => sheet.id === drag?.id);
  if (drag === null || drag.position === null || from < 0) {
    return index * 2;
  }
  return index === from ? drag.position * 2 - 1 : (index > from ? index - 1 : index) * 2;
}
