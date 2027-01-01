import { checkSheetName, type Sheet } from "@table-editor/core";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";

export interface SheetNameFieldProps {
  readonly sheet: Sheet;
  readonly onClose: () => void;
}

/** Field in place of a tab, for its name. A name that cannot be used is refused, and dropped when the field is left. */
export function SheetNameField({ sheet, onClose }: SheetNameFieldProps): ReactElement {
  const { session, snapshot, labels } = useEditor();
  const fieldRef = useRef<HTMLInputElement>(null);
  const isDoneRef = useRef(false);
  const [name, setName] = useState(sheet.name);
  useEffect(() => fieldRef.current?.select(), []);

  const finish = (): void => {
    if (!isDoneRef.current) {
      isDoneRef.current = true;
      onClose();
    }
  };
  const isUsable = checkSheetName(snapshot.workbook, sheet.id, name) === null;
  return (
    <input
      ref={fieldRef}
      className="te-sheet-name"
      style={{ order: snapshot.workbook.sheets.indexOf(sheet) * 2, width: `${Math.max(8, name.length * 2 + 2)}ch` }}
      aria-label={labels.renameSheet}
      aria-invalid={!isUsable}
      autoComplete="off"
      value={name}
      onChange={({ currentTarget }) => setName(currentTarget.value)}
      onBlur={() => {
        if (!isDoneRef.current && isUsable) {
          session.renameSheet(sheet.id, name);
        }
        finish();
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }
        if (event.key === "Enter") {
          // The cell taking the focus would otherwise get the line break.
          event.preventDefault();
          if (session.renameSheet(sheet.id, name)) {
            finish();
          } else {
            event.currentTarget.select();
          }
        } else if (event.key === "Escape") {
          finish();
        }
      }}
    />
  );
}
