import { formatColumn, formatRange, type SheetNameProblem, type TableNotice } from "@table-editor/core";

import type { EditorLabels } from "./EditorLabels.js";

const NAME_PROBLEMS: Readonly<Record<SheetNameProblem, string>> = {
  empty: "名前を入力してください",
  tooLong: "31文字以内にしてください",
  invalidCharacter: "\\ / ? * [ ] : は使えません",
  taken: "同じ名前のシートがあります",
};

/** Text of the editor in Japanese. */
export const japaneseLabels: EditorLabels = {
  tableTools: "表の操作",
  formatTools: "書式",
  undo: "元に戻す",
  redo: "やり直す",
  openFile: "CSV / TSV を開く（ドロップも可）",
  insertRow: "行を挿入",
  insertColumn: "列を挿入",
  deleteRow: "行を削除",
  deleteColumn: "列を削除",
  sortAscending: "昇順で並べ替え",
  sortDescending: "降順で並べ替え",
  transpose: "行と列を入れ替え",
  cut: "切り取り",
  copy: "コピー",
  clearValues: "値を消去",
  clearFormat: "書式をクリア",
  font: "フォント",
  defaultFont: "標準",
  searchFonts: "フォントを検索",
  noFonts: "見つかりません",
  addFont: "フォントファイルを追加…",
  fontGroups: { added: "追加したフォント", japanese: "日本語", latin: "欧文" },
  fontSize: "文字サイズ (pt)",
  fontSizes: "文字サイズの一覧",
  bold: "太字",
  italic: "斜体",
  underline: "下線",
  strikethrough: "取り消し線",
  textColor: "文字色",
  automaticColor: "自動（黒）",
  background: "背景色",
  noBackground: "塗りつぶしなし",
  otherColor: "ほかの色",
  alignments: { left: "左揃え", center: "中央揃え", right: "右揃え" },
  rangeField: "セル番地",
  valueField: "セルの値",
  selectAll: "すべて選択",
  fillHandle: "ドラッグで連続データを入力",
  cellMenu: "セルの操作",
  dropFile: "ここにドロップして開く",
  sheets: "シート",
  sheetList: "シートの一覧",
  currentSheet: "表示中",
  newSheet: "新しいシート",
  sheetName: (number) => `シート${number}`,
  sheetTabHint: "ダブルクリックで名前を変更 / ドラッグで並べ替え",
  renameSheet: "名前を変更",
  duplicateSheet: "複製",
  moveLeft: "左へ移動",
  moveRight: "右へ移動",
  deleteSheet: "削除",
  mean: "平均",
  count: "個数",
  sum: "合計",
  cell: (address, text) => `セル ${address} ${text}`,
  describeNotice,
};

function describeNotice(notice: TableNotice): string {
  switch (notice.kind) {
    case "copied":
      return `${formatRange(notice.range)} をコピーしました`;
    case "pasted":
      return `${notice.rowCount} 行 × ${notice.columnCount} 列を貼り付けました`;
    case "structureEdited":
      return `${notice.edit.count} ${notice.edit.axis === "row" ? "行" : "列"}を${notice.edit.kind === "insert" ? "挿入" : "削除"}しました`;
    case "filled":
      return "連続データを入力しました";
    case "transposed":
      return "行と列を入れ替えました";
    case "sorted":
      return `${notice.range.top + 1}〜${notice.range.bottom + 1} 行目を ${formatColumn(notice.column)} 列の${notice.direction === "ascending" ? "昇順" : "降順"}で並べ替えました`;
    case "sheetDeleted":
      return `「${notice.name}」を削除しました（Ctrl+Z で元に戻せます）`;
    case "fileOpened":
      return `${notice.name} を新しいシートに読み込みました（${notice.rowCount} 行）`;
    case "fontAdded":
      return `フォント「${notice.name}」を追加しました`;
    case "fontRefused":
      return `${notice.name} はフォントとして読み込めませんでした`;
    case "sheetNameRefused":
      return NAME_PROBLEMS[notice.problem];
    case "rangeRefused":
      return "「B2」や「B2:D5」の形で入力してください";
    case "fontSizeRefused":
      return "文字サイズは 1〜409 の数で入力してください";
    case "clipboardRefused":
      return "コピーできません。Ctrl+C を使ってください";
  }
}
