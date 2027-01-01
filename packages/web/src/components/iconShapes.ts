/** One line of an icon, on a canvas of 20 by 20. */
export interface IconShape {
  readonly path: string;
  /** How it differs from a plain line. */
  readonly tone?: "filled" | "accent" | "danger";
}

const PLUS_ABOVE: IconShape = { path: "M10 2v6M7 5h6", tone: "accent" };
const PLUS_LEFT: IconShape = { path: "M5 7v6M2 10h6", tone: "accent" };
const CROSS_ABOVE: IconShape = { path: "M7.800 2.800l4.400 4.400M12.200 2.800l-4.400 4.400", tone: "danger" };
const CROSS_LEFT: IconShape = { path: "M2.800 7.800l4.400 4.400M7.200 7.800l-4.400 4.400", tone: "danger" };
const ROW: IconShape = { path: "M2.500 11h15v6h-15z", tone: "filled" };
const COLUMN: IconShape = { path: "M11 2.500h6v15h-6z", tone: "filled" };
const DOWN_ARROW = "M6 4v12M3.500 13.500 6 16l2.500-2.500";

/** Lines of every icon. */
export const ICON_SHAPES = {
  undo: [{ path: "M4 8h9a4 4 0 0 1 0 8H8M7 5 4 8l3 3" }],
  redo: [{ path: "M16 8H7a4 4 0 0 0 0 8h5M13 5l3 3-3 3" }],
  open: [{ path: "M3 16V5h5l2 2h7v9z" }],
  insertRow: [ROW, PLUS_ABOVE],
  insertColumn: [COLUMN, PLUS_LEFT],
  deleteRow: [ROW, CROSS_ABOVE],
  deleteColumn: [COLUMN, CROSS_LEFT],
  sortAscending: [{ path: `${DOWN_ARROW}M11 5h3M11 10h4.500M11 15h6` }],
  sortDescending: [{ path: `${DOWN_ARROW}M11 5h6M11 10h4.500M11 15h3` }],
  transpose: [{ path: "M3 3h5v5H3zM12 5h3a2 2 0 0 1 2 2v3M15 8.500 17 10.500l2-2M5 12v3a2 2 0 0 0 2 2h3" }],
  cut: [{ path: "M5 14a2 2 0 1 0 .1 0M15 14a2 2 0 1 0 .1 0M6.500 14.500 14 3M13.500 14.500 6 3" }],
  copy: [{ path: "M7 7h10v10H7zM13 7V3H3v10h4" }],
  clear: [{ path: "M5 5l10 10M15 5 5 15" }],
  clearFormat: [{ path: "M3.500 6V4h11v2M9 4 7 16M5 16h4M13 12l4 4M17 12l-4 4" }],
  background: [
    {
      path: "M9 3l6.500 6.500-5 5a1 1 0 0 1-1.400 0L4 9.400a1 1 0 0 1 0-1.400zM4 9h11M17 12.500c1.300 1.800 1.300 3 0 3s-1.300-1.200 0-3z",
    },
  ],
  alignLeft: [{ path: "M3 5h14M3 10h8M3 15h11" }],
  alignCenter: [{ path: "M3 5h14M6 10h8M4.500 15h11" }],
  alignRight: [{ path: "M3 5h14M9 10h8M6 15h11" }],
  chevronDown: [{ path: "M6 8l4 4 4-4" }],
  plus: [{ path: "M10 4v12M4 10h12" }],
  list: [{ path: "M4 6h12M4 10h12M4 14h12" }],
  rename: [{ path: "M4 16l1-4 8.500-8.500 3 3L8 15z" }],
  left: [{ path: "M12 4l-6 6 6 6" }],
  right: [{ path: "M8 4l6 6-6 6" }],
  trash: [{ path: "M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11" }],
} as const satisfies Readonly<Record<string, readonly IconShape[]>>;

/** Name of an icon. */
export type IconName = keyof typeof ICON_SHAPES;
