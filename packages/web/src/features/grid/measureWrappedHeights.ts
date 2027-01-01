import { type CellStyle, findMerge, formatValue, getCell, type Sheet } from "@table-editor/core";

import { DEFAULT_COLUMN_WIDTH } from "@/domain/cellDefaults.js";
import { ROW_PADDING } from "@/domain/rowHeights.js";

import { toCellCss } from "./toCellCss.js";

const CACHE_LIMIT = 20_000;
/** The line below a cell is part of the padding of its row. */
const CELL_LINE = 1;

interface WrappedCell {
  readonly row: number;
  readonly key: string;
  readonly text: string;
  readonly style: CellStyle;
  readonly width: number;
}

/**
 * Heights in pixels that the rows with wrapped text need.
 *
 * The browser lays out each text once in an element added to the host for a moment; the cache keeps the heights.
 */
export function measureWrappedHeights(sheet: Sheet, host: HTMLElement, cache: Map<string, number>): ReadonlyMap<number, number> {
  const cells = findWrappedCells(sheet);
  if (cache.size > CACHE_LIMIT) {
    cache.clear();
  }
  const unknown = new Map(cells.filter(({ key }) => !cache.has(key)).map((cell) => [cell.key, cell]));
  if (unknown.size > 0) {
    const container = document.createElement("div");
    const elements = [...unknown.values()].map((cell) => [cell.key, createCellElement(cell)] as const);
    container.append(...elements.map(([, element]) => element));
    host.append(container);
    for (const [key, element] of elements) {
      cache.set(key, element.offsetHeight - CELL_LINE + ROW_PADDING);
    }
    container.remove();
  }
  const heights = new Map<number, number>();
  for (const { row, key } of cells) {
    heights.set(row, Math.max(heights.get(row) ?? 0, cache.get(key) ?? 0));
  }
  return heights;
}

function findWrappedCells({ table, styles, columnWidths, merges }: Sheet): readonly WrappedCell[] {
  return styles.flatMap((rowStyles, row) =>
    rowStyles.flatMap((style, column) => {
      const text = style?.isWrapped === true ? formatValue(getCell(table, row, column), style.numberFormat) : "";
      if (style === null || text === "") {
        return [];
      }
      const merge = findMerge(merges, row, column) ?? { top: row, bottom: row, left: column, right: column };
      if (merge.top < merge.bottom) {
        return [];
      }
      const width = Array.from(
        { length: merge.right - column + 1 },
        (_column, offset) => columnWidths[column + offset] ?? DEFAULT_COLUMN_WIDTH,
      ).reduce((total, one) => total + one);
      const key = [width, style.fontFamily, style.fontSize, style.bold, style.italic, text].join("|");
      return [{ row, key, text, style, width }];
    }),
  );
}

function createCellElement({ text, style, width }: WrappedCell): HTMLElement {
  const element = document.createElement("div");
  element.className = "te-cell te-measured";
  element.textContent = text;
  Object.assign(element.style, toCellCss(style), { width: `${width}px` });
  return element;
}
