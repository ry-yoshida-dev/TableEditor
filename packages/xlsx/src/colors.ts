import { findChild, listChildren, readNumber, type XmlElement } from "./xml.js";

/** Colors of the theme in the order cells refer to them. */
export type ThemeColors = readonly string[];

const OFFICE_THEME: ThemeColors = [
  "ffffff",
  "000000",
  "e7e6e6",
  "44546a",
  "4472c4",
  "ed7d31",
  "a5a5a5",
  "ffc000",
  "5b9bd5",
  "70ad47",
  "0563c1",
  "954f72",
];
/** Background comes before text, other than in the theme itself. */
const THEME_ORDER = ["lt1", "dk1", "lt2", "dk2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
/** Colors 8 to 63 of older files. Colors 0 to 7 repeat the first eight. */
const INDEXED_COLORS: readonly string[] = [
  "000000",
  "ffffff",
  "ff0000",
  "00ff00",
  "0000ff",
  "ffff00",
  "ff00ff",
  "00ffff",
  "800000",
  "008000",
  "000080",
  "808000",
  "800080",
  "008080",
  "c0c0c0",
  "808080",
  "9999ff",
  "993366",
  "ffffcc",
  "ccffff",
  "660066",
  "ff8080",
  "0066cc",
  "ccccff",
  "000080",
  "ff00ff",
  "ffff00",
  "00ffff",
  "800080",
  "800000",
  "008080",
  "0000ff",
  "00ccff",
  "ccffff",
  "ccffcc",
  "ffff99",
  "99ccff",
  "ff99cc",
  "cc99ff",
  "ffcc99",
  "3366ff",
  "33cccc",
  "99cc00",
  "ffcc00",
  "ff9900",
  "ff6600",
  "666699",
  "969696",
  "003366",
  "339966",
  "003300",
  "333300",
  "993300",
  "993366",
  "333399",
  "333333",
];

/** Colors of a theme part; those of Office when there is none. */
export function readTheme(theme: XmlElement | undefined): ThemeColors {
  const scheme = listChildren(findChild(theme, "themeElements"), "clrScheme");
  return THEME_ORDER.map((name, index) => {
    const color = scheme.find((one) => one.name === name)?.children[0];
    return (color?.attributes["lastClr"] ?? color?.attributes["val"] ?? OFFICE_THEME[index] ?? "000000").toLowerCase();
  });
}

/** Color of an element as `#rrggbb`, or null for the automatic one. */
export function readColor(element: XmlElement | undefined, theme: ThemeColors): string | null {
  const rgb = element?.attributes["rgb"];
  const indexed = readNumber(element, "indexed");
  const themed = readNumber(element, "theme");
  const plain =
    rgb?.slice(-6) ??
    (themed === null ? undefined : theme[themed]) ??
    (indexed === null ? undefined : INDEXED_COLORS[indexed < 8 ? indexed : indexed - 8]);
  return plain !== undefined && /^[\da-f]{6}$/i.test(plain) ? `#${applyTint(plain, readNumber(element, "tint") ?? 0)}`.toLowerCase() : null;
}

/** Lighten a color, or darken it with a negative tint, by its lightness alone. */
function applyTint(color: string, tint: number): string {
  if (tint === 0) {
    return color;
  }
  const channels = [0, 2, 4].map((start) => Number.parseInt(color.slice(start, start + 2), 16) / 255);
  const highest = Math.max(...channels);
  const lowest = Math.min(...channels);
  const lightness = (highest + lowest) / 2;
  const spread = highest - lowest;
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
  const tinted = tint < 0 ? lightness * (1 + tint) : lightness * (1 - tint) + tint;
  const range = saturation * (1 - Math.abs(2 * tinted - 1));
  return channels
    .map((channel) => Math.round((spread === 0 ? tinted : tinted + ((channel - lightness) / spread) * range) * 255))
    .map((channel) => Math.min(Math.max(channel, 0), 255).toString(16).padStart(2, "0"))
    .join("");
}
