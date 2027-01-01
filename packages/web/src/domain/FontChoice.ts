/** Heading a font is listed under. */
export type FontGroup = "added" | "japanese" | "latin";

/** Font offered for cells. The page must be able to draw it under its family name. */
export interface FontChoice {
  readonly family: string;
  /** Name shown in place of the family name, such as the Japanese one. */
  readonly label?: string;
  readonly group: FontGroup;
}

/** Fonts whose family name or label holds a text, whatever the letter case or width. */
export function searchFonts(fonts: readonly FontChoice[], text: string): readonly FontChoice[] {
  const wanted = fold(text.trim());
  return fonts.filter(({ family, label = "" }) => fold(family).includes(wanted) || fold(label).includes(wanted));
}

function fold(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}
