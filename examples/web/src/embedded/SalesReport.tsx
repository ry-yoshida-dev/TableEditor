import { createWorkbook } from "@table-editor/core";
import { TableEditor, useTableSession } from "@table-editor/web";
import { type ReactElement, useState } from "react";

import { createSampleWorkbook } from "../sampleWorkbook.js";

const GOALS = createWorkbook("目標", [
  ["店舗", "目標", "達成率"],
  ["本店", 1800, "98%"],
  ["駅前店", 1350, "101%"],
  ["郊外店", 1000, "99%"],
]);

/** Page of an application with styles of its own: a table to edit, and one to look at. */
export function SalesReport(): ReactElement {
  const sales = useTableSession(createSampleWorkbook);
  const goals = useTableSession(() => GOALS);
  const [isReadOnly, setIsReadOnly] = useState(false);
  return (
    <main>
      <h1>売上レポート</h1>
      <section aria-label="売上">
        <header>
          <h3>売上</h3>
          <button type="button" onClick={() => setIsReadOnly(!isReadOnly)}>
            {isReadOnly ? "編集する" : "編集を終える"}
          </button>
        </header>
        <div className="sales">
          <TableEditor session={sales} isReadOnly={isReadOnly} />
        </div>
      </section>
      <section aria-label="目標">
        <header>
          <h3>目標</h3>
        </header>
        <div className="goals">
          <TableEditor session={goals} isReadOnly hasToolbars={false} hasValueBar={false} hasStatusBar={false} />
        </div>
      </section>
    </main>
  );
}
