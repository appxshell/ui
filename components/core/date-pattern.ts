// Writes a date in a CLDR pattern, the notation of a system's date format. `Intl` takes options, not patterns.

const NAMES = ["short", "long", "narrow"] as const;

/** One field of the pattern: a number of at least as many digits as it has letters, or from three letters on a name. */
function writeField(field: string, date: Date, locale: string): string {
  const number = (value: number) => String(value).padStart(field.length, "0");
  const name = NAMES[Math.max(field.length - 3, 0)] ?? "short";
  const part = (type: Intl.DateTimeFormatPartTypes, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
      .formatToParts(date)
      .find((found) => found.type === type)?.value ?? "";
  switch (field.charAt(0)) {
    case "y":
    case "u": {
      const year = date.getUTCFullYear();
      return number(field.length === 2 ? year % 100 : year);
    }
    case "M":
      // Beside a day some languages write the month's name in another form than alone.
      return field.length < 3 ? number(date.getUTCMonth() + 1) : part("month", { month: name, day: "numeric" });
    case "L":
      return field.length < 3 ? number(date.getUTCMonth() + 1) : part("month", { month: name });
    case "d":
      return number(date.getUTCDate());
    case "E":
    case "c":
      return part("weekday", { weekday: name });
    case "G":
      return part("era", { era: name });
    default:
      return "";
  }
}

/** The day `date` is in UTC, in `pattern`, with the names in it in the language of `locale`. */
export function writeDate(pattern: string, date: Date, locale: string): string {
  return pattern
    .replaceAll(/'((?:[^']|'')*)'|([A-Za-z])\2*/g, (match: string, quoted: string | undefined) => {
      if (quoted === undefined) return writeField(match, date, locale);
      return quoted === "" ? "'" : quoted.replaceAll("''", "'");
    })
    .trim();
}
