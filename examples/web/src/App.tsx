import { TableEditor, useTableSession } from "@table-editor/web";
import type { ReactElement } from "react";

import { createSampleWorkbook } from "./sampleWorkbook.js";

/** The editor filling the page. */
export function App(): ReactElement {
  const session = useTableSession(createSampleWorkbook);
  return <TableEditor session={session} />;
}
