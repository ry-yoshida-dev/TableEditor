const SMALLEST = 1;
const LARGEST = 409;

/** Font size written in half-width or full-width digits, in half points, or null when it is not from 1 to 409. */
export function parseFontSize(text: string): number | null {
  const size = text.trim() === "" ? Number.NaN : Number(text.normalize("NFKC"));
  return size >= SMALLEST && size <= LARGEST ? Math.round(size * 2) / 2 : null;
}
