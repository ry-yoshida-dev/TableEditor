const DAY_SECONDS = 86_400;
/** Days from the start of the spreadsheet calendar to 1970-01-01. */
const UNIX_EPOCH_DAY = 25_569;
/** Spreadsheets count a February 29 in 1900, which did not exist, as day 60. */
const FALSE_LEAP_DAY = 60;
const MONTHS = ["January", "February", "March", "April", "May", "June"].concat([
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const JAPANESE_WEEKDAYS = "日月火水木金土";
const TOKEN_PATTERN = /"[^"]*"|\\.|\[h+\]|y+|m+|d+|h+|s+|a{3,4}|am\/pm|./gi;
const DATE_PATTERN = /^(?:(\d{4})(?:[/-](\d{1,2})[/-](\d{1,2})|年(\d{1,2})月(\d{1,2})日))?(?:(?:^|[ T]+)(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;

/**
 * Text of a date or time written as spreadsheets count it: days from 1900, with the time as fraction.
 *
 * The pattern consists of `yyyy`, `m`, `mm`, `d`, `h`, `mm` next to hours or seconds, `ss` and the like, as in Excel.
 * Gives null for a number before the calendar.
 */
export function formatDate(serial: number, pattern: string): string | null {
  const seconds = Math.round(serial * DAY_SECONDS);
  if (seconds < 0) {
    return null;
  }
  const day = Math.floor(seconds / DAY_SECONDS);
  const shift = day < FALSE_LEAP_DAY ? 1 : 0;
  const date = new Date((seconds + (shift - UNIX_EPOCH_DAY) * DAY_SECONDS) * 1000);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const tokens = pattern.match(TOKEN_PATTERN) ?? [];
  const isHalfDay = tokens.some((token) => /^am\/pm$/i.test(token));
  const unitOf = (token: string | undefined): string => token?.replace("[", "").charAt(0).toLowerCase() ?? "";
  const isMinute = (index: number): boolean => {
    const isUnit = (token: string): boolean => /^(?:\[h+\]|[ymdhs]+)$/i.test(token);
    return unitOf(tokens.slice(0, index).findLast(isUnit)) === "h" || unitOf(tokens.slice(index + 1).find(isUnit)) === "s";
  };
  return tokens
    .map((token, index) => {
      const pad = (number: number): string => String(number).padStart(Math.min(token.length, 2), "0");
      const lower = token.toLowerCase();
      if (/^["\\]/.test(token)) {
        return token.replace(/^\\|"/g, "");
      }
      if (/^\[h+\]$/.test(lower)) {
        return String(Math.floor(seconds / 3600));
      }
      if (lower === "am/pm") {
        return date.getUTCHours() < 12 ? "AM" : "PM";
      }
      if (/^a{3,4}$/.test(lower)) {
        return `${JAPANESE_WEEKDAYS.charAt(date.getUTCDay())}${lower.length === 4 ? "曜日" : ""}`;
      }
      switch (unitOf(token)) {
        case "y":
          return token.length <= 2 ? pad(date.getUTCFullYear() % 100) : String(date.getUTCFullYear());
        case "m":
          return isMinute(index)
            ? pad(date.getUTCMinutes())
            : nameOrNumber(MONTHS, date.getUTCMonth(), token.length, pad(date.getUTCMonth() + 1));
        case "d":
          return nameOrNumber(WEEKDAYS, date.getUTCDay(), token.length, pad(date.getUTCDate()));
        case "h":
          return pad(isHalfDay ? ((date.getUTCHours() + 11) % 12) + 1 : date.getUTCHours());
        case "s":
          return pad(date.getUTCSeconds());
        default:
          return token;
      }
    })
    .join("");
}

/** Text of a date with nothing left out, which {@link parseDate} reads. */
export function formatEditableDate(serial: number): string | null {
  const seconds = Math.round(serial * DAY_SECONDS);
  const time = seconds % DAY_SECONDS === 0 ? "" : seconds % 60 === 0 ? "h:mm" : "h:mm:ss";
  return formatDate(serial, seconds < DAY_SECONDS ? time || "h:mm" : `yyyy/m/d ${time}`.trim());
}

/** Number of a date such as `2026/1/5`, `2026-01-05 9:30`, `2026年1月5日` or `9:30`, or null when the text is not one. */
export function parseDate(text: string): number | null {
  const plain = text.normalize("NFKC").trim();
  const match = DATE_PATTERN.exec(plain);
  if (match === null || plain === "") {
    return null;
  }
  const [, year, month, day, japaneseMonth, japaneseDay, hours = "0", minutes = "0", seconds = "0"] = match;
  const time = (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) / DAY_SECONDS;
  if (Number(minutes) > 59 || Number(seconds) > 59 || Number(hours) > 23) {
    return null;
  }
  if (year === undefined) {
    return time;
  }
  const monthIndex = Number(month ?? japaneseMonth) - 1;
  const date = new Date(Date.UTC(Number(year), monthIndex, Number(day ?? japaneseDay)));
  const serial = date.getTime() / 1000 / DAY_SECONDS + UNIX_EPOCH_DAY;
  const isReal = date.getUTCMonth() === monthIndex && date.getUTCDate() === Number(day ?? japaneseDay);
  return isReal && serial > 1 ? serial - (serial <= FALSE_LEAP_DAY ? 1 : 0) + time : null;
}

function nameOrNumber(names: readonly string[], index: number, length: number, number: string): string {
  const name = names[index] ?? "";
  return length <= 2 ? number : length === 3 ? name.slice(0, 3) : name;
}
