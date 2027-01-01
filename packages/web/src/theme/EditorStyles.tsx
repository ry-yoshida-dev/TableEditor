import type { ReactElement } from "react";

import { baseStyles } from "./baseStyles.js";
import { gridStyles } from "./gridStyles.js";
import { popupStyles } from "./popupStyles.js";
import { searchStyles } from "./searchStyles.js";
import { statusStyles } from "./statusStyles.js";
import { toolbarStyles } from "./toolbarStyles.js";

const STYLE_SHEET = [baseStyles, toolbarStyles, gridStyles, statusStyles, popupStyles, searchStyles].join("\n");

/** Style sheet of the editor, put into the page once however many editors it has. */
export function EditorStyles(): ReactElement {
  return (
    <style href="table-editor" precedence="default">
      {STYLE_SHEET}
    </style>
  );
}
