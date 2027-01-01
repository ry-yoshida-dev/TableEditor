import { MAXIMUM_DECIMALS, type NumberFormat } from "@table-editor/core";

/** Codes files refer to by number alone. */
const BUILT_IN_CODES: Readonly<Partial<Record<number, string>>> = {
  1: "0",
  2: "0.00",
  3: "#,##0",
  4: "#,##0.00",
  5: '"¥"#,##0',
  6: '"¥"#,##0',
  7: '"¥"#,##0.00',
  8: '"¥"#,##0.00',
  9: "0%",
  10: "0.00%",
  11: "0.00E+00",
  14: "yyyy/m/d",
  15: "d-mmm-yy",
  16: "d-mmm",
  17: "mmm-yy",
  18: "h:mm AM/PM",
  19: "h:mm:ss AM/PM",
  20: "h:mm",
  21: "h:mm:ss",
  22: "yyyy/m/d h:mm",
  27: "yyyy/m/d",
  28: 'yyyy"年"m"月"d"日"',
  29: 'yyyy"年"m"月"d"日"',
  30: "m/d/yy",
  31: 'yyyy"年"m"月"d"日"',
  32: 'h"時"mm"分"',
  33: 'h"時"mm"分"ss"秒"',
  34: 'yyyy"年"m"月"',
  35: 'm"月"d"日"',
  36: "yyyy/m/d",
  37: "#,##0",
  38: "#,##0",
  39: "#,##0.00",
  40: "#,##0.00",
  41: "#,##0",
  42: '"¥"#,##0',
  43: "#,##0.00",
  44: '"¥"#,##0.00',
  45: "mm:ss",
  46: "[h]:mm:ss",
  47: "mm:ss",
  48: "0.0E+0",
  50: "yyyy/m/d",
  51: 'm"月"d"日"',
  52: 'yyyy"年"m"月"',
  53: 'm"月"d"日"',
  54: 'm"月"d"日"',
  55: 'yyyy"年"m"月"',
  56: 'm"月"d"日"',
  57: "yyyy/m/d",
  58: 'm"月"d"日"',
};

/** Number format of a code, or of a number for one of the built-in codes. Null stands for the general format. */
export function readNumberFormat(id: number, code: string | undefined): NumberFormat | null {
  const [positive = ""] = splitSections(code ?? BUILT_IN_CODES[id] ?? "General");
  const symbol = /\[\$([^\]-]+)(?:-[^\]]*)?\]/.exec(positive)?.[1] ?? /[¥$€£₩]/.exec(positive.replace(/\[[^\]]*\]/g, ""))?.[0];
  // Colors, languages, conditions, padding and fillers do not matter here; elapsed hours do.
  const plain = positive.replace(/\[(?!h+\])[^\]]*\]/gi, "").replace(/[_*]./g, "");
  const letters = plain.replace(/"[^"]*"|\\./g, "");
  if (/general/i.test(letters) || letters.includes("@")) {
    return null;
  }
  if (/[ydhs]|m/i.test(letters.replace(/e[+-]/gi, ""))) {
    // Years of Japanese eras are shown in the western calendar.
    return {
      kind: "date",
      pattern: plain
        .replace(/g{1,3}e{1,2}/gi, "yyyy")
        .replace(/\.0+/g, "")
        .trim(),
    };
  }
  if (!/[0#?]/.test(letters)) {
    return null;
  }
  const decimals = Math.min(/\.([0#?]+)/.exec(letters)?.[1]?.length ?? 0, MAXIMUM_DECIMALS);
  if (/e[+-]/i.test(letters)) {
    return { kind: "scientific", decimals };
  }
  if (letters.includes("%")) {
    return { kind: "percent", decimals };
  }
  return symbol === undefined ? { kind: "number", decimals, isGrouped: letters.includes(",") } : { kind: "currency", decimals, symbol };
}

/** Code of a number format. */
export function writeFormatCode(format: NumberFormat): string {
  switch (format.kind) {
    case "number":
      return `${format.isGrouped ? "#,##0" : "0"}${writeDecimals(format.decimals)}`;
    case "currency":
      return `"${format.symbol.replaceAll('"', "")}"#,##0${writeDecimals(format.decimals)}`;
    case "percent":
      return `0${writeDecimals(format.decimals)}%`;
    case "scientific":
      return `0${writeDecimals(format.decimals)}E+00`;
    case "date":
      return format.pattern;
  }
}

function writeDecimals(decimals: number): string {
  return decimals > 0 ? `.${"0".repeat(decimals)}` : "";
}

/** Parts of a code for positive, negative and zero numbers and for text. */
function splitSections(code: string): readonly string[] {
  return code.match(/(?:"[^"]*"|\\.|[^;])+/g) ?? [];
}
