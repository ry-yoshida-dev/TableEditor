import { formatCommaSeparated } from "@table-editor/core";
import { type ReactElement, useRef } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { saveCsvFile } from "@/behaviors/saveFile.js";
import { Icon } from "@/components/Icon.js";
import { Toolbar } from "@/components/Toolbar.js";
import { ToolButton } from "@/components/ToolButton.js";

import { FreezeButton } from "./FreezeButton.js";

export interface TableToolbarProps {
  readonly onOpenFile: (file: File) => void;
}

/** Undo, files, searching, rows and columns, and sorting. */
export function TableToolbar({ onOpenFile }: TableToolbarProps): ReactElement {
  const { session, snapshot, labels, focusGrid, openSearch } = useEditor();
  const fileRef = useRef<HTMLInputElement>(null);
  const run = (command: () => void) => (): void => {
    command();
    focusGrid();
  };
  return (
    <Toolbar label={labels.tableTools}>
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
        accept=".csv,.tsv,.txt"
        hidden
        onChange={({ currentTarget }) => {
          const file = currentTarget.files?.[0];
          if (file !== undefined) {
            onOpenFile(file);
          }
          currentTarget.value = "";
        }}
      />
      <ToolButton
        label={labels.saveFile}
        onClick={run(() => {
          session.commitDraft();
          const { name, table } = session.getActiveSheet();
          saveCsvFile(`${name}.csv`, formatCommaSeparated(table));
        })}
      >
        <Icon name="save" />
      </ToolButton>
      <span className="te-separator" />
      <ToolButton label={labels.search} shortcut="Ctrl+F" onClick={openSearch}>
        <Icon name="search" />
      </ToolButton>
      <FreezeButton />
      <span className="te-separator" />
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
      <span className="te-separator" />
      <ToolButton label={labels.sortAscending} onClick={run(() => session.sort("ascending"))}>
        <Icon name="sortAscending" />
      </ToolButton>
      <ToolButton label={labels.sortDescending} onClick={run(() => session.sort("descending"))}>
        <Icon name="sortDescending" />
      </ToolButton>
      <ToolButton label={labels.transpose} onClick={run(() => session.transpose())}>
        <Icon name="transpose" />
      </ToolButton>
    </Toolbar>
  );
}
