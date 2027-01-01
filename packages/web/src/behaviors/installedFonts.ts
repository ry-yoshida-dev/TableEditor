import type { FontChoice } from "@/domain/FontChoice.js";

/** Fonts that come with Windows and macOS or are commonly installed. */
const CANDIDATES: readonly FontChoice[] = [
  { family: "Yu Gothic UI", label: "游ゴシック UI", group: "japanese" },
  { family: "Yu Gothic", label: "游ゴシック", group: "japanese" },
  { family: "Meiryo", label: "メイリオ", group: "japanese" },
  { family: "BIZ UDPGothic", group: "japanese" },
  { family: "BIZ UDGothic", group: "japanese" },
  { family: "MS PGothic", label: "ＭＳ Ｐゴシック", group: "japanese" },
  { family: "UD Digi Kyokasho N-R", label: "UD デジタル教科書体", group: "japanese" },
  { family: "Yu Mincho", label: "游明朝", group: "japanese" },
  { family: "BIZ UDPMincho", group: "japanese" },
  { family: "MS PMincho", label: "ＭＳ Ｐ明朝", group: "japanese" },
  { family: "Hiragino Sans", label: "ヒラギノ角ゴシック", group: "japanese" },
  { family: "Hiragino Mincho ProN", label: "ヒラギノ明朝", group: "japanese" },
  { family: "Noto Sans JP", group: "japanese" },
  { family: "Noto Serif JP", group: "japanese" },
  { family: "Arial", group: "latin" },
  { family: "Calibri", group: "latin" },
  { family: "Segoe UI", group: "latin" },
  { family: "Verdana", group: "latin" },
  { family: "Times New Roman", group: "latin" },
  { family: "Georgia", group: "latin" },
  { family: "Cambria", group: "latin" },
  { family: "Consolas", group: "latin" },
  { family: "Courier New", group: "latin" },
];

const SAMPLE = "mmlliWQ@gあ永";

/** Well-known fonts this computer has, found by whether text set in one is as wide as in the fallback. */
export function findInstalledFonts(): readonly FontChoice[] {
  const context = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (context === null) {
    return [];
  }
  const measure = (font: string): number => {
    context.font = `60px ${font}`;
    return context.measureText(SAMPLE).width;
  };
  return CANDIDATES.filter(({ family }) =>
    ["monospace", "serif"].some((fallback) => Math.abs(measure(`${JSON.stringify(family)}, ${fallback}`) - measure(fallback)) > 0.1),
  );
}
