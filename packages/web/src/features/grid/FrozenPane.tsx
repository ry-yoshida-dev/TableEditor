import type { ReactElement, ReactNode } from "react";

export interface FrozenPaneProps {
  /** Which cells it keeps in view: first rows, first columns, or those in both. */
  readonly kind: "rows" | "columns" | "corner";
  readonly width: number;
  readonly height: number;
  readonly children: ReactNode;
}

/** Part of the grid that stays in view while the cells scroll below it. */
export function FrozenPane({ kind, width, height, children }: FrozenPaneProps): ReactElement {
  return (
    <div className={`te-pane te-pane-${kind}`}>
      <div className="te-pane-cells" style={{ width, height }}>
        {children}
      </div>
    </div>
  );
}
