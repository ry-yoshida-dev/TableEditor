import { type RangeSummary, summarizeRange } from "@table-editor/core";
import { type ReactElement, useMemo } from "react";

import { useEditor } from "@/behaviors/EditorContext.js";
import type { EditorLabels } from "@/domain/labels/EditorLabels.js";

/** What was done last, and totals of the selected cells. */
export function StatusText(): ReactElement {
  const { session, snapshot, labels } = useEditor();
  const { table } = session.getActiveSheet();
  const { top, left, bottom, right } = session.getValueRange();
  const summary = useMemo(() => summarizeRange(table, { top, left, bottom, right }), [table, top, left, bottom, right]);
  return (
    <>
      <span className="te-notice" role="status">
        {snapshot.notice !== null && labels.describeNotice(snapshot.notice)}
      </span>
      <span className="te-summary">
        {listTotals(summary, labels).map((total) => (
          <span key={total}>{total}</span>
        ))}
      </span>
    </>
  );
}

function listTotals({ count, numberCount, sum, mean }: RangeSummary, labels: EditorLabels): readonly string[] {
  const hasNumbers = numberCount > 1 && mean !== null;
  return [
    ...(hasNumbers ? [`${labels.mean} ${Number(mean.toFixed(2))}`] : []),
    ...(count > 1 ? [`${labels.count} ${count}`] : []),
    ...(hasNumbers ? [`${labels.sum} ${Number(sum.toFixed(6))}`] : []),
  ];
}
