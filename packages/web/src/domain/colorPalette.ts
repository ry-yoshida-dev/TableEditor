const NEUTRALS: readonly string[] = [
  "#000000",
  "#333333",
  "#555555",
  "#777777",
  "#999999",
  "#b5b5b5",
  "#cccccc",
  "#e0e0e0",
  "#f2f2f2",
  "#ffffff",
];

/** The default color cycle of Matplotlib, so that a table can match the colors of a chart. */
const HUES: readonly string[] = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#7f7f7f",
  "#bcbd22",
  "#17becf",
];

/** Colors offered for text and backgrounds, in rows of ten. */
export const COLOR_PALETTE: readonly string[] = [
  ...NEUTRALS,
  ...HUES.map((color) => mixColor(color, 255, 0.8)),
  ...HUES.map((color) => mixColor(color, 255, 0.45)),
  ...HUES,
  ...HUES.map((color) => mixColor(color, 0, 0.4)),
];

function mixColor(color: string, gray: number, share: number): string {
  const channels = [1, 3, 5].map((start) => Math.round(Number.parseInt(color.slice(start, start + 2), 16) * (1 - share) + gray * share));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
