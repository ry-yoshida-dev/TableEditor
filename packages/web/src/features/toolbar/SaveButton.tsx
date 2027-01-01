import { MenuButton } from "@style-controls/web";
import type { ReactElement } from "react";

import { saveSheet, saveWorkbook } from "@/behaviors/files.js";
import { useEditor } from "@/behaviors/EditorContext.js";
import { Icon } from "@/components/Icon.js";

/** Button opening the formats to save in. */
export function SaveButton(): ReactElement {
  const { session, labels, focusGrid } = useEditor();
  return (
    <MenuButton
      label={labels.save}
      icon={<Icon name="save" />}
      groups={[
        [
          { label: labels.saveWorkbook, icon: <Icon name="save" />, onSelect: () => void saveWorkbook(session, labels.workbookName) },
          { label: labels.saveSheet, icon: <Icon name="save" />, onSelect: () => saveSheet(session) },
        ],
      ]}
      onClose={focusGrid}
    />
  );
}
