// Dates as the user's system writes them: `Intl` knows a region's formats, not the one the user set.

import { locale, localeSettings } from "nsh";
import type { HourCycle } from "nsh/base";

import { writeDate } from "./date-pattern";

/** The ISO value as a moment in UTC, so that no time zone moves its day. */
const inUTC = (iso: string) => new Date(iso.length === 10 ? iso : iso + "Z");

/**
 * An ISO date in the system's short format (`localeSettings().shortDatePattern`), which has what the user changed in
 * it. Names in it are in the language of `locale()`.
 */
export const shortDate = (iso: string): string => writeDate(localeSettings().shortDatePattern, inUTC(iso), locale());

/** The system's hour cycle, by the names the time field has for it. */
export function systemHourCycle(): HourCycle {
  const cycle = localeSettings().hourCycle;
  return cycle === "h11" || cycle === "h12" ? "h12" : "h23";
}

/** A time of day, `"HH:mm"` or `"HH:mm:ss"`, in the system's hour cycle and the language of `locale()`, to the minute. */
export function shortTime(time: string): string {
  const hourCycle = systemHourCycle();
  return new Intl.DateTimeFormat(locale(), {
    hour: hourCycle === "h12" ? "numeric" : "2-digit",
    minute: "2-digit",
    hourCycle,
    timeZone: "UTC",
  }).format(inUTC(`2000-01-01T${time}`));
}

export type ShortDateTimeOptions = {
  /** The system's by default. */
  hourCycle?: HourCycle;
  /** Shows the seconds. */
  seconds?: boolean;
};

const DATE_PARTS = new Set<string>(["era", "year", "month", "day", "weekday"]);

/** An ISO date and time: the system's short date and hour cycle, joined as the language of `locale()` joins them. */
export function shortDateTime(iso: string, options: ShortDateTimeOptions = {}): string {
  const parts = new Intl.DateTimeFormat(locale(), {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: options.seconds ? "2-digit" : undefined,
    hourCycle: options.hourCycle ?? systemHourCycle(),
    timeZone: "UTC",
  }).formatToParts(inUTC(iso));
  const isDate = (part: Intl.DateTimeFormatPart) => DATE_PARTS.has(part.type);
  const text = (some: Intl.DateTimeFormatPart[]) => some.map((part) => part.value).join("");
  const before = parts.slice(0, parts.findIndex(isDate));
  const after = parts.slice(parts.findLastIndex(isDate) + 1);
  return text(before) + shortDate(iso) + text(after);
}
