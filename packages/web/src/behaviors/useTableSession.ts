import { TableSession, type Workbook } from "@table-editor/core";
import { useState } from "react";

/** Session kept for the life of the component, starting from a workbook. */
export function useTableSession(createWorkbook: () => Workbook): TableSession {
  const [session] = useState(() => new TableSession(createWorkbook()));
  return session;
}
