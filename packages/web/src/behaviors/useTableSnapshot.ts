import type { TableSession, TableSnapshot } from "@table-editor/core";
import { useSyncExternalStore } from "react";

/** State of a session, rendering again whenever it changes. */
export function useTableSnapshot(session: TableSession): TableSnapshot {
  return useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
}
