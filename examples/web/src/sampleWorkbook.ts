import { activateSheet, addSheet, createWorkbook, formatCells, getSheet, updateSheet, type Workbook } from "@table-editor/core";

/** Made-up sales of three shops, and a list of goods. */
export function createSampleWorkbook(): Workbook {
  const sales = createWorkbook("売上", [
    ["月", "本店", "駅前店", "郊外店", "平均気温", "メモ"],
    [1, 120, 88, 64, 6, "初売り"],
    [2, 115, 92, 61, 7],
    [3, 138, 101, 70, 10],
    [4, 142, 97, 78, 15],
    [5, 150, 112, 83, 20, "連休"],
    [6, 146, 118, 79, 23],
    [7, 163, 121, 96, 27],
    [8, 171, 119, 104, 28, "改装"],
    [9, 158, 125, 90, 24, "改装"],
    [10, 149, 131, 82, 18],
    [11, 160, 128, 85, 13],
    [12, 188, 149, 97, 8, "歳末"],
  ]);
  const header = { top: 0, left: 0, bottom: 0, right: 5 };
  const styled = formatCells(getSheet(sales, sales.activeId), header, {
    bold: true,
    background: "#dbe8f7",
    horizontalAlignment: "center",
  });
  const withGoods = addSheet(updateSheet(sales, sales.activeId, styled), "商品", [
    ["商品", "価格", "在庫"],
    ["りんご", 150, 40],
    ["みかん", 80, 120],
    ["ぶどう", 600, 15],
  ]);
  return activateSheet(withGoods, sales.activeId);
}
