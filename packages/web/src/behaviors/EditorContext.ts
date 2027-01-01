import type { TableSession, TableSnapshot } from "@table-editor/core";
import { createContext, use } from "react";

import type { EditorLabels } from "@/domain/labels/EditorLabels.js";

/** What every part of an editor works with. */
export interface EditorContextValue {
  readonly session: TableSession;
  readonly snapshot: TableSnapshot;
  readonly labels: EditorLabels;
  /** Whether the workbook is only shown. */
  readonly isReadOnly: boolean;
  /** Put the keyboard back into the grid. */
  readonly focusGrid: () => void;
  /** Show the panel to find and replace, with the keyboard in it. */
  readonly openSearch: () => void;
}

/** Hands the parts of an editor what they work with. */
export const EditorContext = createContext<EditorContextValue | null>(null);

/**
 * The editor a part is in.
 *
 * @throws {ReferenceError} Outside an editor.
 */
export function useEditor(): EditorContextValue {
  const editor = use(EditorContext);
  if (editor === null) {
    throw new ReferenceError("This part must be rendered inside a TableEditor.");
  }
  return editor;
}
