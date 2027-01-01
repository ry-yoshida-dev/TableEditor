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
  openFile: "Excel / CSV / TSV を開く（ドロップも可）",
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
  verticalAlignments: { top: "上揃え", middle: "上下中央揃え", bottom: "下揃え" },
  isWrapped: "折り返して全体を表示",
  merge: "セルの結合",
  merges: { center: "結合して中央揃え", all: "結合", rows: "行ごとに結合" },
  unmerge: "結合を解除",
  paintFormat: "書式のコピー（次に選んだセルに貼り付け）",
  borders: "罫線",
  borderPlacements: {
    all: "格子",
    outside: "外枠",
    inside: "内側",
    top: "上罫線",
    bottom: "下罫線",
    left: "左罫線",
    right: "右罫線",
  },
  noBorders: "枠なし",
  borderLine: "線の種類",
  borderLines: { thin: "細線", medium: "中線", thick: "太線", dashed: "破線", dotted: "点線", double: "二重線" },
  borderColor: "線の色",
  numberFormat: "表示形式",
  numberFormats: {
    general: "標準",
    number: "数値",
    currency: "通貨",
    percent: "パーセント",
    scientific: "指数",
    date: "日付",
    time: "時刻",
  },
  moreDecimals: "小数点以下の桁数を増やす",
  fewerDecimals: "小数点以下の桁数を減らす",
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
  save: "ファイルに保存",
  saveWorkbook: "Excel（.xlsx）・全シート",
  saveSheet: "CSV・表示中のシート",
  workbookName: "ブック",
  search: "検索と置換",
  searchText: "検索する文字",
  replacement: "置き換える文字",
  isCaseSensitive: "大文字と小文字を区別",
  isWholeCell: "セル全体が一致",
  previousMatch: "前へ",
  nextMatch: "次へ",
  replaceNext: "置換",
  replaceAll: "すべて置換",
  close: "閉じる",
  matchCount: (position, count) => (position === null ? `${count} 件` : `${position} / ${count} 件`),
  freeze: "行・列の固定",
  freezeBeforeCell: "選択セルの上と左を固定",
  freezeFirstRow: "先頭の行を固定",
  freezeFirstColumn: "先頭の列を固定",
  unfreeze: "固定を解除",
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
    case "replaced":
      return `${notice.cellCount} 個のセルを置換しました`;
    case "merged":
      return `結合しました。先頭以外の ${notice.droppedCount} 個の値は消えています（Ctrl+Z で元に戻せます）`;
    case "mergedRefused":
      return "結合したセルを含む範囲は並べ替えできません。先に結合を解除してください";
    case "workbookOpened":
      return `${notice.name} から ${notice.sheetCount} シートを読み込みました${notice.formulaCount === 0 ? "" : `（数式 ${notice.formulaCount} 個は計算結果の値になります）`}`;
    case "fileRefused":
      return `${notice.name} は開けませんでした。パスワード付きのファイルと .xls には対応していません`;
    case "notFound":
      return "見つかりません";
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
