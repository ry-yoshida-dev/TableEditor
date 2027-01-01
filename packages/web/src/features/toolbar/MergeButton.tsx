import { MenuButton } from "@style-controls/web";
import { isOverlapping } from "@table-editor/core";
import type { ReactElement } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

/** Button opening the ways to show the selected cells as one. */
export function MergeButton(): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  const range = session.getValueRange();
  const hasMerge = session.getActiveSheet().merges.some((merge) => isOverlapping(merge, range));
  const hasColumns = range.left < range.right;
  const isOne = !hasColumns && range.top === range.bottom;
  return (
    <MenuButton
      label={labels.merge}
      icon={<Icon name="merge" />}
      isPressed={hasMerge}
      groups={[
        [
          { label: labels.merges.center, icon: <Icon name="merge" />, isDisabled: isOne, onSelect: () => session.mergeCells("center") },
          { label: labels.merges.all, icon: <Icon name="merge" />, isDisabled: isOne, onSelect: () => session.mergeCells("all") },
          {
            label: labels.merges.rows,
            icon: <Icon name="mergeRows" />,
            isDisabled: !hasColumns,
            onSelect: () => session.mergeCells("rows"),
          },
        ],
        [{ label: labels.unmerge, icon: <Icon name="unmerge" />, isDisabled: !hasMerge, onSelect: () => session.unmergeCells() }],
      ]}
      onClose={focusGrid}
    />
  );
}
