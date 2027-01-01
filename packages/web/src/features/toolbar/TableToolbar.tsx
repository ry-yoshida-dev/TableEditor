import { CompactToolbar, ToolbarSeparator, ToolButton } from "@style-controls/web";
import { type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

import { FreezeButton } from "./FreezeButton.js";
import { SaveButton } from "./SaveButton.js";

export interface TableToolbarProps {
  readonly onOpenFile: (file: File) => void;
}

/** Undo, files, searching, rows and columns, and sorting; only saving and searching where nothing can be changed. */
export function TableToolbar({ onOpenFile }: TableToolbarProps): ReactElement {
  const { session, snapshot, labels, isReadOnly, focusGrid, openSearch } = useEditor();
  const fileRef = useRef<HTMLInputElement>(null);
  const run = (command: () => void) => (): void => {
    command();
    focusGrid();
  };
  if (isReadOnly) {
    return (
      <CompactToolbar label={labels.tableTools} moreLabel={labels.moreTools}>
        <SaveButton />
        <ToolButton label={labels.search} shortcut="Ctrl+F" onClick={openSearch}>
          <Icon name="search" />
        </ToolButton>
      </CompactToolbar>
    );
  }
  return (
    <CompactToolbar label={labels.tableTools} moreLabel={labels.moreTools}>
      <ToolButton label={labels.undo} shortcut="Ctrl+Z" isDisabled={!snapshot.canUndo} onClick={run(() => session.undo())}>
        <Icon name="undo" />
      </ToolButton>
      <ToolButton label={labels.redo} shortcut="Ctrl+Y" isDisabled={!snapshot.canRedo} onClick={run(() => session.redo())}>
        <Icon name="redo" />
      </ToolButton>
      <ToolButton label={labels.openFile} onClick={() => fileRef.current?.click()}>
        <Icon name="open" />
      </ToolButton>
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xlsm,.csv,.tsv,.txt"
        hidden
        onChange={({ currentTarget }) => {
          const file = currentTarget.files?.[0];
          if (file !== undefined) {
            onOpenFile(file);
          }
          currentTarget.value = "";
        }}
      />
      <SaveButton />
      <ToolbarSeparator />
      <ToolButton label={labels.search} shortcut="Ctrl+F" onClick={openSearch}>
        <Icon name="search" />
      </ToolButton>
      <FreezeButton />
      <ToolbarSeparator />
      <ToolButton label={labels.insertRow} shortcut="Ctrl+Shift++" onClick={run(() => session.editStructure("insert", "row"))}>
        <Icon name="insertRow" />
      </ToolButton>
      <ToolButton label={labels.insertColumn} onClick={run(() => session.editStructure("insert", "column"))}>
        <Icon name="insertColumn" />
      </ToolButton>
      <ToolButton label={labels.deleteRow} shortcut="Ctrl+-" onClick={run(() => session.editStructure("delete", "row"))}>
        <Icon name="deleteRow" />
      </ToolButton>
      <ToolButton label={labels.deleteColumn} onClick={run(() => session.editStructure("delete", "column"))}>
        <Icon name="deleteColumn" />
      </ToolButton>
      <ToolbarSeparator />
      <ToolButton label={labels.sortAscending} onClick={run(() => session.sort("ascending"))}>
        <Icon name="sortAscending" />
      </ToolButton>
      <ToolButton label={labels.sortDescending} onClick={run(() => session.sort("descending"))}>
        <Icon name="sortDescending" />
      </ToolButton>
      <ToolButton label={labels.transpose} onClick={run(() => session.transpose())}>
        <Icon name="transpose" />
      </ToolButton>
    </CompactToolbar>
  );
}
