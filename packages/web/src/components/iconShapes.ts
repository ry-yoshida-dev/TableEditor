/** One line of an icon, on a canvas of 20 by 20. */
export interface IconShape {
  readonly path: string;
  /** How it differs from a plain line. */
  readonly tone?: "filled" | "tint" | "faint" | "accent" | "danger";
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
  clear: [
    { path: "M5.800 8.200l6 6L10 16H7.800l-4.400-4.400a1.300 1.300 0 0 1 0-1.900z", tone: "tint" },
    {
      path: "M10 16l6.600-6.600a1.300 1.300 0 0 0 0-1.900l-4-4a1.300 1.300 0 0 0-1.900 0L3.400 9.700a1.300 1.300 0 0 0 0 1.900L7.800 16zM5.800 8.200l6 6",
    },
  ],
  clearFormat: [
    { path: "M12.200 11.600l3.700 3.700-2.200 2.200h-1.400l-2.200-2.200a1 1 0 0 1 0-1.500z", tone: "tint" },
    { path: "M2 13 6.500 2.500 10 10.500M3.600 9.300h5.800" },
    { path: "M13.700 17.500l4.100-4.100a1 1 0 0 0 0-1.500l-2-2a1 1 0 0 0-1.500 0l-4.200 4.100a1 1 0 0 0 0 1.500l2.200 2z" },
  ],
  background: [
    {
      path: "M9 3l6.500 6.500-5 5a1 1 0 0 1-1.400 0L4 9.400a1 1 0 0 1 0-1.400zM4 9h11M17 12.500c1.300 1.800 1.300 3 0 3s-1.300-1.200 0-3z",
    },
  ],
  alignLeft: [{ path: "M3 5h14M3 10h8M3 15h11" }],
  alignCenter: [{ path: "M3 5h14M6 10h8M4.500 15h11" }],
  alignRight: [{ path: "M3 5h14M9 10h8M6 15h11" }],
  alignTop: [{ path: "M3 4h14M5.500 8h9" }],
  alignMiddle: [{ path: "M3 8h14M5.500 12h9" }],
  alignBottom: [{ path: "M5.500 12h9M3 16h14" }],
  wrap: [{ path: "M3 5h14M3 10h11.500a2.500 2.500 0 0 1 0 5H11M13 13l-2 2 2 2M3 15h4" }],
  paint: [{ path: "M4 3h10v4.500H4z", tone: "tint" }, { path: "M4 3h10v4.500H4zM14 5h3v4.500H9V12M7.500 12h3v5.500h-3z" }],
  borderAll: [{ path: "M3 3h14M17 3v14M3 17h14M3 3v14M3 10h14M10 3v14" }],
  borderOutside: [{ path: "M3 10h14M10 3v14", tone: "faint" }, { path: "M3 3h14M17 3v14M3 17h14M3 3v14" }],
  borderInside: [{ path: "M3 3h14M17 3v14M3 17h14M3 3v14", tone: "faint" }, { path: "M3 10h14M10 3v14" }],
  borderTop: [{ path: "M17 3v14M3 17h14M3 3v14M3 10h14M10 3v14", tone: "faint" }, { path: "M3 3h14" }],
  borderBottom: [{ path: "M3 3h14M17 3v14M3 3v14M3 10h14M10 3v14", tone: "faint" }, { path: "M3 17h14" }],
  borderLeft: [{ path: "M3 3h14M17 3v14M3 17h14M3 10h14M10 3v14", tone: "faint" }, { path: "M3 3v14" }],
  borderRight: [{ path: "M3 3h14M3 17h14M3 3v14M3 10h14M10 3v14", tone: "faint" }, { path: "M17 3v14" }],
  borderNone: [{ path: "M3 3h14M17 3v14M3 17h14M3 3v14M3 10h14M10 3v14", tone: "faint" }],
  fewerDecimals: [{ path: "M3 8.500h.01M8.500 3.500a2 2.500 0 1 0 .01 0z" }, { path: "M16 14H7M10 11l-3 3 3 3", tone: "accent" }],
  moreDecimals: [
    { path: "M3 8.500h.01M8 3.500a2 2.500 0 1 0 .01 0zM14.500 3.500a2 2.500 0 1 0 .01 0z" },
    { path: "M5 14h9M11 11l3 3-3 3", tone: "accent" },
  ],
  merge: [{ path: "M3 4h14v12H3z" }, { path: "M5 10h3.500M7 8l2 2-2 2M15 10h-3.500M13 8l-2 2 2 2", tone: "accent" }],
  unmerge: [{ path: "M3 4h14v12H3zM10 4v12" }],
  mergeRows: [{ path: "M3 4h14v12H3zM3 10h14" }],
  save: [{ path: "M10 3v9M6.500 8.500 10 12l3.500-3.500M3.500 13v4h13v-4" }],
  search: [{ path: "M8.500 3a5.500 5.500 0 1 0 .01 0M12.500 12.500 17 17" }],
  replace: [{ path: "M3 5h7M3 9h4M16.500 6v5a3 3 0 0 1-3 3H9M11.500 11.500 9 14l2.500 2.500" }],
  replaceAll: [{ path: "M3 3.500h9M3 7h7M3 10.500h4M16.500 6v5a3 3 0 0 1-3 3H9M11.500 11.500 9 14l2.500 2.500" }],
  freeze: [{ path: "M3 3h14v4.500H7.500V17H3z", tone: "tint" }, { path: "M3 3h14v14H3zM3 7.500h14M7.500 3v14" }],
  freezeRow: [{ path: "M3 3h14v4.500H3z", tone: "tint" }, { path: "M3 3h14v14H3zM3 7.500h14" }],
  freezeColumn: [{ path: "M3 3h4.500v14H3z", tone: "tint" }, { path: "M3 3h14v14H3zM7.500 3v14" }],
  close: [{ path: "M5 5l10 10M15 5 5 15" }],
  chevronUp: [{ path: "M6 12l4-4 4 4" }],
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
