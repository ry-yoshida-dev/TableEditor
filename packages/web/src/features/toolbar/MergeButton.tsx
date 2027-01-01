import { isOverlapping } from "@table-editor/core";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";

import { MenuButton } from "./MenuButton.js";

/** Button opening the ways to show the selected cells as one. */
export function MergeButton(): ReactElement {
  const { session, labels } = useEditor();
  const range = session.getValueRange();
  const hasMerge = session.getActiveSheet().merges.some((merge) => isOverlapping(merge, range));
  const hasColumns = range.left < range.right;
  const isOne = !hasColumns && range.top === range.bottom;
  return (
    <MenuButton
      label={labels.merge}
      icon="merge"
      isPressed={hasMerge}
      groups={[
        [
          { label: labels.merges.center, icon: "merge", isDisabled: isOne, onSelect: () => session.mergeCells("center") },
          { label: labels.merges.all, icon: "merge", isDisabled: isOne, onSelect: () => session.mergeCells("all") },
          { label: labels.merges.rows, icon: "mergeRows", isDisabled: !hasColumns, onSelect: () => session.mergeCells("rows") },
        ],
        [{ label: labels.unmerge, icon: "unmerge", isDisabled: !hasMerge, onSelect: () => session.unmergeCells() }],
      ]}
    />
  );
}
