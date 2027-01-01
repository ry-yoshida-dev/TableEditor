const POINTS_PER_PIXEL = 0.75;

const JAPANESE_FONT_PATTERN = /[\u3040-\u9fff]|^(?:Yu |MS |Meiryo)/u;

/** Pixels a digit of the default font of a file is wide, which its column widths are counted in. */
export function measureDigit(fontFamily: string | null): number {
  return fontFamily !== null && JAPANESE_FONT_PATTERN.test(fontFamily.normalize("NFKC")) ? 8 : 7;
}

/** Column width in pixels. */
export function toPixelWidth(width: number, digitWidth: number): number {
  return Math.round(width * digitWidth);
}

/** Column width in digits, as in a file. */
export function toDigitWidth(pixels: number, digitWidth: number): number {
  return Math.round((pixels / digitWidth) * 10_000) / 10_000;
}

/** Row height in pixels. */
export function toPixelHeight(points: number): number {
  return Math.round(points / POINTS_PER_PIXEL);
}

/** Row height in points. */
export function toPointHeight(pixels: number): number {
  return pixels * POINTS_PER_PIXEL;
}
