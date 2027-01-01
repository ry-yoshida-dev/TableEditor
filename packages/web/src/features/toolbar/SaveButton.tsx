import type { ReactElement } from "react";

import { saveSheet, saveWorkbook } from "@/behaviors/files.js";
import { useEditor } from "@/behaviors/EditorContext.js";

import { MenuButton } from "./MenuButton.js";

/** Button opening the formats to save in. */
export function SaveButton(): ReactElement {
  const { session, labels } = useEditor();
  return (
    <MenuButton
      label={labels.save}
      icon="save"
      groups={[
        [
          { label: labels.saveWorkbook, icon: "save", onSelect: () => void saveWorkbook(session, labels.workbookName) },
          { label: labels.saveSheet, icon: "save", onSelect: () => saveSheet(session) },
        ],
      ]}
    />
  );
}
